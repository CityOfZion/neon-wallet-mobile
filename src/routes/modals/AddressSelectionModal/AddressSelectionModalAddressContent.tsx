import { useEffect, useState } from 'react'

import type { TBSServiceName } from '@cityofzion/bs-multichain'
import { useTranslation } from 'react-i18next'

import { TwButton } from '@/components/TwButton'
import { TwInput } from '@/components/TwInput'

import { StringHelper } from '@/helpers/StringHelper'

import { useNameService } from '@/hooks/useNameService'

import { ModalLayout } from '@/layouts/ModalLayout'

type TProps = {
  onSelect: (address: string) => void
  blockchain?: TBSServiceName
}

export const AddressSelectionModalAddressContent = ({ onSelect, blockchain }: TProps) => {
  const { t } = useTranslation('modals', { keyPrefix: 'addressSelection' })
  const { t: tCommonBlockchain } = useTranslation('common', { keyPrefix: 'blockchain' })

  const [addressInput, setAddressInput] = useState('')
  const { validateAddressOrNS, validatedAddress, isValidatingAddressOrDomainAddress, isValidAddressOrDomainAddress } =
    useNameService()

  const handleChange = (value: string) => {
    const cleaned = StringHelper.removeSpecialCharacters(value, { allowSpaces: false, allowDots: true })
    setAddressInput(cleaned)
  }

  const handleSelect = () => {
    if (validatedAddress) {
      onSelect(validatedAddress)
      return
    }
    onSelect(addressInput)
  }

  useEffect(() => {
    if (addressInput && blockchain) {
      validateAddressOrNS(addressInput, blockchain)
    }
  }, [addressInput, blockchain, validateAddressOrNS])

  const hasBlockchain = !!blockchain
  const hasErrorAddress = hasBlockchain && isValidAddressOrDomainAddress === false

  const isButtonDisabled =
    !addressInput || isValidatingAddressOrDomainAddress || (hasBlockchain && !isValidAddressOrDomainAddress)

  return (
    <ModalLayout.KeyboardAvoidingContent keyboardVerticalOffset={240}>
      <TwInput
        aria-label={t('inputLabel')}
        placeholder={t('inputPlaceholder')}
        value={addressInput}
        maxLength={200}
        clearable
        pastable
        onChangeText={handleChange}
        error={hasErrorAddress ? t('errors.invalidAddress', { blockchain: tCommonBlockchain(blockchain) }) : undefined}
        loading={isValidatingAddressOrDomainAddress}
      />

      <ModalLayout.KeyboardAvoidingArea>
        <TwButton
          variant="contained-light"
          label={t('buttonLabel')}
          disabled={isButtonDisabled}
          onPress={handleSelect}
        />
      </ModalLayout.KeyboardAvoidingArea>
    </ModalLayout.KeyboardAvoidingContent>
  )
}
