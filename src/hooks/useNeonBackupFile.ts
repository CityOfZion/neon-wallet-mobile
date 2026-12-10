import crypto from 'crypto'
import * as ExpoCrypto from 'expo-crypto'
import { useTranslation } from 'react-i18next'

import { BlockchainServiceHelper } from '@/helpers/BlockchainServiceHelper'
import { DateHelper } from '@/helpers/DateHelper'
import { AppError } from '@/helpers/ErrorHelper'
import { NeonBackupHelper } from '@/helpers/NeonBackupHelper'
import { SecureStoreHelper } from '@/helpers/SecureStoreHelper'
import type {
  TValidationSchemaHelperBackupAccountSchema,
  TValidationSchemaHelperNeonBackupDataSchema,
  TValidationSchemaHelperNeonBackupFileSchema,
} from '@/helpers/ValidationSchemaHelper'
import { ValidationSchemaHelper } from '@/helpers/ValidationSchemaHelper'

import { useDoesAccountExist, useImportAccounts } from './useAccountActions'
import { useAccountsSelector } from './useAccountSelector'
import { useContactsSelector } from './useContactSelector'
import { useFileSystem } from './useFileSystem'
import { useAppDispatch } from './useRedux'
import { useCreateWallet, useEditWallet, useFindWalletByMnemonic } from './useWalletActions'
import { useWalletsSelector } from './useWalletSelector'

import { contactReducerActions } from '@/store/reducers/contact'
import type { TUseImportAccountsParams, TUseNeonBackupGeneratedData, TUseNeonBackupWalletToCreate } from '@/types/hooks'
import type { TContactAddress } from '@/types/store'

export const useNeonCreateBackup = () => {
  const { wallets } = useWalletsSelector()
  const { accounts } = useAccountsSelector()
  const { contacts } = useContactsSelector()
  const { editWallet } = useEditWallet()

  const { writeFile } = useFileSystem()

  const handleCreateBackupFormat = async () => {
    const backupFile: TValidationSchemaHelperNeonBackupDataSchema = {
      wallets: [],
      contacts: [],
    }

    backupFile.contacts = contacts.map(contact => ({
      id: contact.id,
      name: contact.name,
      addresses: contact.addresses.map(address => ({ address: address.address, blockchain: address.blockchain })),
    }))

    const backupAccountsByWalletId = new Map<string, TValidationSchemaHelperBackupAccountSchema[]>()

    const accountPromises = accounts.map(async account => {
      const key = await SecureStoreHelper.getKey(account)

      const backupAccount: TValidationSchemaHelperBackupAccountSchema = {
        id: account.id,
        idWallet: account.idWallet,
        address: account.address,
        blockchain: account.blockchain,
        name: account.name,
        order: account.order,
        type: account.type,
        key: key || undefined,
        skin: account.skin,
      }

      const walletAccounts = backupAccountsByWalletId.get(backupAccount.idWallet) || []
      backupAccountsByWalletId.set(backupAccount.idWallet, [...walletAccounts, backupAccount])
    })

    await Promise.all(accountPromises)

    const walletPromises = wallets.map(async wallet => {
      const mnemonic = await SecureStoreHelper.getMnemonic(wallet)

      await editWallet({ wallet, data: { backupStatus: 'successful' } })

      const walletAccounts = backupAccountsByWalletId.get(wallet.id) || []

      backupFile.wallets.push({
        id: wallet.id,
        name: wallet.name,
        // It is always standard because we are following the NWD format
        type: 'standard',
        mnemonic: mnemonic || undefined,
        accounts: walletAccounts,
      })
    })

    await Promise.all(walletPromises)

    return backupFile
  }

  const handleCreateBackup = async (password: string) => {
    const backupFileData = await handleCreateBackupFormat()
    const backupFileDataString = JSON.stringify(backupFileData)
    const iv = ExpoCrypto.getRandomBytes(16)
    const key = crypto.pbkdf2Sync(password, 'salt', 100000, 24, 'sha256')
    const cipher = crypto.createCipheriv(NeonBackupHelper.algorithm, key as any, iv)
    const encrypted =
      Buffer.from(iv).toString('hex') + cipher.update(backupFileDataString, 'utf8', 'hex') + cipher.final('hex')

    const backupFile: TValidationSchemaHelperNeonBackupFileSchema = {
      version: NeonBackupHelper.version,
      data: encrypted,
    }

    await writeFile(
      `neon-backup-${DateHelper.getCurrentFullDateString()}.${NeonBackupHelper.fileExtension}`,
      JSON.stringify(backupFile),
      'application/json'
    )
  }

  return {
    handleCreateBackup,
  }
}

export const useNeonBackupFile = () => {
  const { t } = useTranslation('hooks', { keyPrefix: 'useNeonBackupFile' })
  const dispatch = useAppDispatch()
  const { createWallet } = useCreateWallet()
  const { findWalletByMnemonic } = useFindWalletByMnemonic()
  const { doesAccountExist } = useDoesAccountExist()
  const { importAccounts } = useImportAccounts()

  const validateAndParseFile = (
    fileName: string,
    content: string
  ): TValidationSchemaHelperNeonBackupFileSchema | undefined => {
    if (!fileName.endsWith(`.${NeonBackupHelper.fileExtension}.json`)) return undefined

    try {
      const backupFile = JSON.parse(content)
      const validatedFile = ValidationSchemaHelper.parseBackupFile(backupFile)

      if (validatedFile.version !== NeonBackupHelper.version) return undefined

      return validatedFile
    } catch {
      return undefined
    }
  }

  const handleTryDecryptData = (file: TValidationSchemaHelperNeonBackupFileSchema, password: string) => {
    try {
      const iv = Buffer.from(file.data.slice(0, 32), 'hex')
      const key = crypto.pbkdf2Sync(password, 'salt', 100000, 24, 'sha256')
      const decipher = crypto.createDecipheriv(NeonBackupHelper.algorithm, key as any, iv as any)
      const decrypted = decipher.update(file.data.slice(32), 'hex', 'utf8') + decipher.final('utf8')
      const parsedData = JSON.parse(decrypted)

      return ValidationSchemaHelper.parseBackupData(parsedData)
    } catch (error) {
      throw new AppError(t('errors.wrongPassword'), error)
    }
  }

  const handleGenerateData = (data: TValidationSchemaHelperNeonBackupDataSchema): TUseNeonBackupGeneratedData => {
    const contactsToCreate: TUseNeonBackupGeneratedData['contactsToCreate'] = []
    const walletsToCreate: TUseNeonBackupWalletToCreate[] = []

    data.contacts.forEach(contact => {
      const addresses: TContactAddress[] = []
      contact.addresses.forEach(address => {
        if (!BlockchainServiceHelper.doesBlockchainSupported(address.blockchain)) return
        addresses.push({ address: address.address, blockchain: address.blockchain })
      })

      contactsToCreate.push({
        id: contact.id,
        name: contact.name,
        addresses,
      })
    })

    data.wallets.forEach(backupWallet => {
      const accountsToImport: TUseImportAccountsParams['accountsToImport'] = []

      backupWallet.accounts.forEach(backupAccount => {
        const fixedAccount = NeonBackupHelper.fixAccountProperties(backupAccount)

        if (!fixedAccount || doesAccountExist(fixedAccount)) return

        accountsToImport.push({ ...fixedAccount, key: backupAccount.key })
      })

      if (accountsToImport.length === 0) return

      const fixedWallet = NeonBackupHelper.fixWalletProperties(backupWallet)

      walletsToCreate.push({
        walletToCreate: {
          ...fixedWallet,
          mnemonic: backupWallet.mnemonic,
        },
        accountsToImport,
      })
    })

    return { walletsToCreate, contactsToCreate }
  }

  const handleImportBackupData = async (generatedData: TUseNeonBackupGeneratedData) => {
    try {
      generatedData.contactsToCreate.forEach(contact => {
        dispatch(contactReducerActions.saveContact(contact))
      })

      const promises = generatedData.walletsToCreate.map(async ({ walletToCreate, accountsToImport }) => {
        let wallet = walletToCreate.mnemonic ? await findWalletByMnemonic(walletToCreate.mnemonic) : null

        if (!wallet) {
          wallet = await createWallet(walletToCreate)
        }

        await importAccounts({ wallet, accountsToImport })
      })

      await Promise.allSettled(promises)
    } catch (error) {
      throw AppError.wrap(error, t('errors.importData'))
    }
  }

  return {
    validateAndParseFile,
    handleTryDecryptData,
    handleGenerateData,
    handleImportBackupData,
  }
}
