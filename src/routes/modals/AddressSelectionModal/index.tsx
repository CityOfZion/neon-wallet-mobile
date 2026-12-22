import { useState } from 'react'

import { useTranslation } from 'react-i18next'

import { Tabs } from '@/components/Tabs'

import { ModalLayout } from '@/layouts/ModalLayout'

import { AddressSelectionModalAccountsContent } from './AddressSelectionModalAccountsContent'
import { AddressSelectionModalAddressContent } from './AddressSelectionModalAddressContent'
import { AddressSelectionModalContactsContent } from './AddressSelectModalContactsContent'

import type { TRootStackScreenProps } from '@/types/stacks'

export const AddressSelectionModal = ({ navigation, route }: TRootStackScreenProps<'AddressSelectionModal'>) => {
  const { onSelect, title, blockchain } = route.params

  const { t } = useTranslation('modals', { keyPrefix: 'addressSelection' })

  const [value, setValue] = useState('address')

  const handleSelect = (address: string) => {
    onSelect(address)
    navigation.goBack()
  }

  return (
    <ModalLayout.Root>
      <ModalLayout.Header>
        <ModalLayout.Title className="text-xl">{title || t('title')}</ModalLayout.Title>
        <ModalLayout.CloseButton />
      </ModalLayout.Header>

      <Tabs.Root value={value} onValueChange={setValue} className="mt-5 flex-grow">
        <Tabs.List className="px-5">
          <Tabs.Trigger value="address" label={t('addressTabLabel')} />
          <Tabs.Trigger value="accounts" label={t('accountsTabLabel')} disabled={!blockchain} />
          <Tabs.Trigger value="contacts" label={t('contactsTabLabel')} disabled={!blockchain} />
        </Tabs.List>

        <Tabs.Content value="address">
          <AddressSelectionModalAddressContent onSelect={handleSelect} blockchain={blockchain} />
        </Tabs.Content>

        <Tabs.Content value="accounts">
          <AddressSelectionModalAccountsContent onSelect={handleSelect} blockchain={blockchain} />
        </Tabs.Content>

        <Tabs.Content value="contacts">
          <AddressSelectionModalContactsContent onSelect={handleSelect} blockchain={blockchain} />
        </Tabs.Content>
      </Tabs.Root>
    </ModalLayout.Root>
  )
}
