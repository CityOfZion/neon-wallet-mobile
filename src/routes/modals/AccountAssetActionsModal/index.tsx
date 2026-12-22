import { useTranslation } from 'react-i18next'

import { Button } from '@/components/Button'
import { MenuButton } from '@/components/MenuButton'

import { useBalance } from '@/hooks/useBalances'
import { useIsConnectedSelector } from '@/hooks/useUtilitySelector'

import { ModalLayout } from '@/layouts/ModalLayout'

import TbStepInto from '@/assets/images/tb-step-into.svg'
import TbStepOut from '@/assets/images/tb-step-out.svg'

import type { TRootStackScreenProps } from '@/types/stacks'

export const AccountAssetActionsModal = ({ navigation, route }: TRootStackScreenProps<'AccountAssetActionsModal'>) => {
  const { account } = route.params

  const { t } = useTranslation('modals', { keyPrefix: 'accountAssetActions' })
  const { t: tCommon } = useTranslation('common')
  const { isNotConnected } = useIsConnectedSelector()
  const balanceQuery = useBalance(account)

  const tokenBalances = balanceQuery.data?.tokensBalances || []

  const isSendDisabled =
    isNotConnected ||
    account.type === 'watch' ||
    tokenBalances.length === 0 ||
    tokenBalances.every(balance => balance.amountNumber <= 0)

  const handlePressReceive = () => {
    navigation.navigate(
      'TabStack',
      {
        screen: 'WalletsStack',
        params: {
          screen: 'ReceiveScreen',
          params: { account },
        },
      },
      {
        pop: true,
      }
    )
  }

  const handlePressSend = () => {
    navigation.navigate('TabStack', {
      screen: 'WalletsStack',
      params: {
        screen: 'SendScreen',
        params: {
          account,
        },
      },
    })
  }

  return (
    <ModalLayout.Root full={false}>
      <ModalLayout.Header />

      <ModalLayout.ScrollContent>
        <MenuButton
          label={t('sendButtonLabel')}
          leftElement={<TbStepOut aria-hidden className="text-neon" />}
          onPress={handlePressSend}
          disabled={isSendDisabled}
        />

        <MenuButton
          label={t('receiveButtonLabel')}
          leftElement={<TbStepInto aria-hidden className="text-neon" />}
          onPress={handlePressReceive}
        />

        <Button variant="text" label={tCommon('general.cancel')} className="mt-7" onPress={navigation.goBack} />
      </ModalLayout.ScrollContent>
    </ModalLayout.Root>
  )
}
