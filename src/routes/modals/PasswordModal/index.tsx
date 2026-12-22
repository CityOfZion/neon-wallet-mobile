import { BSUtilsHelper } from '@cityofzion/blockchain-service'
import { Keyboard, Text, View } from 'react-native'

import { AlertErrorBanner } from '@/components/AlertErrorBanner'
import { Banner } from '@/components/Banner'
import { Button } from '@/components/Button'
import { Input } from '@/components/Input'

import { ConstantsHelper } from '@/helpers/ConstantsHelper'
import { AppError } from '@/helpers/ErrorHelper'

import { useActions } from '@/hooks/useActions'

import { ModalLayout } from '@/layouts/ModalLayout'

import type { TRootStackScreenProps } from '@/types/stacks'

type TActionsData = {
  password: string
}

export const PasswordModal = ({ route, navigation }: TRootStackScreenProps<'PasswordModal'>) => {
  const { title, description, inputProps, buttonProps, bannerProps, onConfirm, onError, onRequestClose, onSuccess } =
    route.params

  const { actionData, actionState, handleAct, setError, setDataWrapper } = useActions<TActionsData>({
    password: '',
  })

  const handlePress = async () => {
    try {
      Keyboard.dismiss()
      await BSUtilsHelper.wait(500)
      await onConfirm(actionData.password)
      navigation.goBack()
      await BSUtilsHelper.wait(500)
      await onSuccess()
    } catch (error: any) {
      setError('password', AppError.wrap(error).message)
      await onError?.(error)
    }
  }

  const handleClose = () => {
    navigation.goBack()
    onRequestClose?.()
  }

  return (
    <ModalLayout.Root onRequestClose={handleClose}>
      <ModalLayout.Header>
        <ModalLayout.Title>{title}</ModalLayout.Title>
        <ModalLayout.CloseButton onPress={handleClose} />
      </ModalLayout.Header>

      <ModalLayout.KeyboardAvoidingContent>
        {description && <Text className="mb-6 font-sans-regular text-lg text-white">{description}</Text>}

        <Input
          secureTextEntry
          value={actionData.password}
          maxLength={ConstantsHelper.maximumPasswordLength}
          onChangeText={setDataWrapper('password')}
          disabled={actionState.isActing}
          {...inputProps}
        />

        {actionState.errors.password && <AlertErrorBanner className="mt-2.5" message={actionState.errors.password} />}

        <View className="mt-auto pt-7">{bannerProps && <Banner {...bannerProps} />}</View>

        <ModalLayout.KeyboardAvoidingArea className="pt-7">
          <Button
            {...buttonProps}
            variant="contained-light"
            onPress={handleAct(handlePress)}
            disabled={!actionState.isValid}
            isLoading={actionState.isActing}
          />
        </ModalLayout.KeyboardAvoidingArea>
      </ModalLayout.KeyboardAvoidingContent>
    </ModalLayout.Root>
  )
}
