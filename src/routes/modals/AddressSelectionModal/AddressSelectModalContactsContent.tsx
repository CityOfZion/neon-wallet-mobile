import { useState } from 'react'

import type { TBSServiceName } from '@cityofzion/bs-multichain'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/Button'
import { ContactList } from '@/components/ContactList'

import { useNameServiceLazy } from '@/hooks/useNameService'

import { ModalLayout } from '@/layouts/ModalLayout'

import type { TContact, TContactAddress } from '@/types/store'

type TProps = {
  onSelect: (address: string) => void
  blockchain?: TBSServiceName
}

export const AddressSelectionModalContactsContent = ({ onSelect, blockchain }: TProps) => {
  const { t } = useTranslation('modals', { keyPrefix: 'addressSelection' })
  const { validateAddressOrNS } = useNameServiceLazy()

  const [selectedContact, setSelectedContact] = useState<TContact>()
  const [selectedContactAddress, setSelectedContactAddress] = useState<TContactAddress>()
  const [isLoading, setIsLoading] = useState(false)

  const handlePress = (contact?: TContact, address?: TContactAddress) => {
    setSelectedContact(contact)
    setSelectedContactAddress(address)
  }

  const handleSelect = async () => {
    if (!selectedContactAddress) return

    setIsLoading(true)

    const { address } = await validateAddressOrNS(selectedContactAddress.address, selectedContactAddress.blockchain)

    setIsLoading(false)

    if (!address) return

    onSelect(address)
  }

  return (
    <ModalLayout.ViewContent className="justify-between">
      <ContactList
        selectedContact={selectedContact}
        selectedContactAddress={selectedContactAddress}
        onPress={handlePress}
        blockchains={blockchain ? [blockchain] : undefined}
      />

      <Button
        className="mt-8"
        variant="contained-light"
        label={t('buttonLabel')}
        disabled={!selectedContact || !selectedContactAddress}
        onPress={handleSelect}
        isLoading={isLoading}
      />
    </ModalLayout.ViewContent>
  )
}
