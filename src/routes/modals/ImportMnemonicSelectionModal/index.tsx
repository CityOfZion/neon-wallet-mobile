import React, { Fragment, useMemo, useState } from 'react'

import { BSKeychainHelper } from '@cityofzion/blockchain-service'
import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import type { TAccountSelectionAccordionAccount } from '@/components/AccountSelectionAccordion'
import { AccountSelectionAccordion } from '@/components/AccountSelectionAccordion'
import { ScreenLoader } from '@/components/ScreenLoader'
import { TwButton } from '@/components/TwButton'

import { AccountHelper } from '@/helpers/AccountHelper'
import { AnalyticsHelper } from '@/helpers/AnalyticsHelper'
import { BlockchainServiceHelper } from '@/helpers/BlockchainServiceHelper'

import { useImportAccounts } from '@/hooks/useAccountActions'
import { useMount } from '@/hooks/useMount'
import { usePressOnce } from '@/hooks/usePressOnce'
import { useLastIndexesByWallet } from '@/hooks/useUtilitySelector'
import { useCreateWallet, useFindWalletByMnemonic } from '@/hooks/useWalletActions'

import { ModalLayout } from '@/layouts/ModalLayout'

import type { TUseImportAccountsParams } from '@/types/hooks'
import type { TRootStackScreenProps } from '@/types/stacks'

export const ImportMnemonicSelectionModal = ({ route }: TRootStackScreenProps<'ImportMnemonicSelectionModal'>) => {
  const { mnemonic, onSuccess } = route.params

  const { t } = useTranslation('modals', { keyPrefix: 'importMnemonicSelection' })
  const { t: tCommon } = useTranslation('common')
  const { lastIndexesByWallet } = useLastIndexesByWallet()
  const { createWallet } = useCreateWallet()
  const { findWalletByMnemonic } = useFindWalletByMnemonic()
  const { importAccounts } = useImportAccounts()

  const [generatedAccounts, setGeneratedAccounts] = useState<TAccountSelectionAccordionAccount[]>([])
  const [selectedAccounts, setSelectedAccounts] = useState<TAccountSelectionAccordionAccount[]>([])

  const normalizedMnemonic = useMemo(() => BSKeychainHelper.normalizeMnemonic(mnemonic), [mnemonic])

  const [isImporting, startImport] = usePressOnce(async () => {
    // If the mnemonic already belongs to a wallet, the accounts are added to it instead of creating another one
    let wallet = await findWalletByMnemonic(normalizedMnemonic)

    if (!wallet) {
      wallet = await createWallet({
        name: tCommon('wallet.mnemonicWalletName'),
        type: 'standard',
        mnemonic: normalizedMnemonic,
        backupStatus: 'successful',
      })
    }

    const accountsToImport: TUseImportAccountsParams['accountsToImport'] = selectedAccounts.map(account => ({
      address: account.address,
      blockchain: account.blockchain,
      type: 'standard',
      key: account.key,
      order: account.order,
    }))

    await importAccounts({ wallet, accountsToImport })

    AnalyticsHelper.logEvent('wallet_imported')

    onSuccess()
  })

  const handleSelectAccount = (account: TAccountSelectionAccordionAccount) => {
    setSelectedAccounts(prev => {
      const findIndex = prev.findIndex(AccountHelper.predicate(account))

      if (findIndex === -1) {
        return [...prev, account]
      }

      prev.splice(findIndex, 1)
      return [...prev]
    })
  }

  const { isMounting } = useMount(
    async () => {
      const generatedAccounts = await BlockchainServiceHelper.bsAggregator.generateAccountsFromMnemonic(
        normalizedMnemonic,
        lastIndexesByWallet
      )

      const fixGeneratedAccounts = Array.from(generatedAccounts.entries()).flatMap(([, accounts]) =>
        accounts.map((account, order) => ({ ...account, order }))
      )

      setGeneratedAccounts(fixGeneratedAccounts)
    },
    [],
    1000
  )

  return (
    <ModalLayout.Root>
      <ModalLayout.Header>
        <ModalLayout.Title>{t('title')}</ModalLayout.Title>
        <ModalLayout.CloseButton />
      </ModalLayout.Header>
      <ModalLayout.ScrollContent contentContainerClassName="justify-between">
        {isMounting ? (
          <ScreenLoader />
        ) : (
          <Fragment>
            <View>
              <Text className="my-8 px-6 text-center font-sans-regular text-lg text-white">
                {t('foundAccountsMnemonicLabel')}
              </Text>

              <AccountSelectionAccordion
                selectedAccounts={selectedAccounts}
                accounts={generatedAccounts}
                onPressAccount={handleSelectAccount}
                onToggleAll={setSelectedAccounts}
              />
            </View>

            <TwButton
              variant="contained-light"
              className="mb-4 mt-8"
              label={t('buttonLabel')}
              isLoading={isImporting}
              disabled={selectedAccounts.length === 0}
              onPress={startImport}
            />
          </Fragment>
        )}
      </ModalLayout.ScrollContent>
    </ModalLayout.Root>
  )
}
