import { useCallback } from 'react'

import { BSKeychainHelper } from '@cityofzion/blockchain-service'
import { useTranslation } from 'react-i18next'

import { AppError } from '@/helpers/ErrorHelper'
import { HardwareWalletHelper } from '@/helpers/HardwareWalletHelper'
import { SecureStoreHelper } from '@/helpers/SecureStoreHelper'
import { UtilsHelper } from '@/helpers/UtilsHelper'

import { useDeleteAccount } from './useAccountActions'
import { useAccountsSelector } from './useAccountSelector'
import { useAppDispatch } from './useRedux'
import { useWalletsSelector } from './useWalletSelector'

import { walletReducerActions } from '@/store/reducers/wallet'
import type { TUseCreateWalletParams, TUseEditWalletParams } from '@/types/hooks'
import type { TWallet } from '@/types/store'

export const useCreateWallet = () => {
  const dispatch = useAppDispatch()
  const { t: tCommon } = useTranslation('common')

  const createWallet = useCallback(
    async ({ name, backupStatus, mnemonic, id, type = 'standard' }: TUseCreateWalletParams) => {
      const generatedId = id || UtilsHelper.uuid()

      const newWallet: TWallet = {
        name,
        id: generatedId,
        backupStatus: backupStatus || (type === 'standard' ? 'unsuccessful' : 'successful'),
        type,
      }

      if (type === 'standard') {
        if (!mnemonic) throw new AppError(tCommon('errors.mustHaveMnemonic'))

        await SecureStoreHelper.saveMnemonic(newWallet, mnemonic)
      }

      dispatch(walletReducerActions.saveWallet(newWallet))

      return newWallet
    },
    [dispatch, tCommon]
  )

  return { createWallet }
}

export const useFindWalletByMnemonic = () => {
  const { walletsRef } = useWalletsSelector()

  // Returns the standard wallet that was created or imported with the given mnemonic, if there is one
  const findWalletByMnemonic = useCallback(
    async (mnemonic: string): Promise<TWallet | undefined> => {
      const normalizedMnemonic = BSKeychainHelper.normalizeMnemonic(mnemonic)

      for (const wallet of walletsRef.current) {
        if (wallet.type !== 'standard') continue

        const walletMnemonic = await SecureStoreHelper.getMnemonic(wallet)

        if (walletMnemonic && BSKeychainHelper.normalizeMnemonic(walletMnemonic) === normalizedMnemonic) return wallet
      }

      return undefined
    },
    [walletsRef]
  )

  return { findWalletByMnemonic }
}

export const useDeleteWallet = () => {
  const dispatch = useAppDispatch()
  const { accountsRef } = useAccountsSelector()
  const { deleteAccount } = useDeleteAccount()

  const deleteWallet = useCallback(
    async (wallet: TWallet) => {
      try {
        const accounts = accountsRef.current.filter(account => account.idWallet === wallet.id)
        await Promise.allSettled(accounts.map(account => deleteAccount(account)))

        const isHardwareWalletConnected =
          wallet.type === 'hardware' && accounts.some(account => account.type === 'hardware')
        if (isHardwareWalletConnected) {
          HardwareWalletHelper.disconnect()
        }
      } catch {
        // Empty block
      }

      dispatch(walletReducerActions.deleteWallet(wallet.id))
    },
    [accountsRef, deleteAccount, dispatch]
  )

  return { deleteWallet }
}

export const useEditWallet = () => {
  const dispatch = useAppDispatch()
  const { walletsRef } = useWalletsSelector()

  const editWallet = useCallback(
    async ({ data, wallet }: TUseEditWalletParams) => {
      if (data.mnemonic) {
        await SecureStoreHelper.saveMnemonic(wallet, data.mnemonic)

        delete data.mnemonic
      }

      const updatedWallet = walletsRef.current.find(({ id }) => id === wallet.id)!
      const editedWallet: TWallet = Object.assign({}, updatedWallet, data)

      dispatch(walletReducerActions.saveWallet(editedWallet))

      return editedWallet
    },
    [dispatch, walletsRef]
  )

  return { editWallet }
}
