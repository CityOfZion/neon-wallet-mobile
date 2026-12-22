import React from 'react'

import { useTranslation } from 'react-i18next'

import { Button } from '@/components/Button'
import { MenuButton } from '@/components/MenuButton'

import { useAppDispatch } from '@/hooks/useRedux'

import { ModalLayout } from '@/layouts/ModalLayout'

import TbCheckbox from '@/assets/images/tb-checkbox.svg'

import { notificationReducerActions } from '@/store/reducers/notification'
import type { TRootStackScreenProps } from '@/types/stacks'

export const NotificationContextModal = ({ navigation, route }: TRootStackScreenProps<'NotificationContextModal'>) => {
  const { notification } = route.params

  const { t } = useTranslation('modals', { keyPrefix: 'notificationContext' })
  const { t: tCommon } = useTranslation('common')
  const dispatch = useAppDispatch()

  const handleToggleRead = () => {
    dispatch(
      notificationReducerActions.saveNotification({
        ...notification,
        read: !notification.read,
      })
    )
    navigation.goBack()
  }

  return (
    <ModalLayout.Root full={false}>
      <ModalLayout.Header />

      <ModalLayout.ViewContent>
        <MenuButton
          label={!notification.read ? t('markAsReadButtonLabel') : t('markAsUnreadButtonLabel')}
          leftElement={<TbCheckbox aria-hidden className="text-neon" />}
          onPress={handleToggleRead}
        />

        <Button variant="text" label={tCommon('general.cancel')} className="mt-7" onPress={navigation.goBack} />
      </ModalLayout.ViewContent>
    </ModalLayout.Root>
  )
}
