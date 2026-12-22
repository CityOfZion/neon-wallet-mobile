import React, { useMemo } from 'react'

import type { TBSServiceName } from '@cityofzion/bs-multichain'
import { useTranslation } from 'react-i18next'
import type { ListRenderItem } from 'react-native'
import { FlatList } from 'react-native'

import { BlockchainIcon } from '@/components/BlockchainIcon'
import { MenuButton } from '@/components/MenuButton'
import { Separator } from '@/components/Separator'

import { BlockchainServiceHelper } from '@/helpers/BlockchainServiceHelper'

import { useSelectedNetworkByBlockchainSelector } from '@/hooks/useSettingsSelector'

import { ScreenLayout } from '@/layouts/ScreenLayout'

import type { TMoreStackScreenProps } from '@/types/stacks'

type TItem = {
  blockchain: TBSServiceName
  label: string
  subtitle: string
  onPress(): void
}

const renderItem: ListRenderItem<TItem> = ({ item }) => (
  <MenuButton
    leftElement={<BlockchainIcon blockchain={item.blockchain} className="size-6 text-[none]" />}
    label={item.label}
    subtitle={item.subtitle}
    onPress={item.onPress}
  />
)

export const SettingsProtocolsScreen = ({ navigation }: TMoreStackScreenProps<'SettingsProtocolsScreen'>) => {
  const { selectedNetworkByBlockchain } = useSelectedNetworkByBlockchainSelector()
  const { t } = useTranslation('screens', { keyPrefix: 'settingsProtocols' })
  const { t: tCommon } = useTranslation('common')

  const data = useMemo<TItem[]>(() => {
    return BlockchainServiceHelper.blockchainNames.map(blockchain => ({
      blockchain,
      label: tCommon(`blockchain.${blockchain}`),
      subtitle: selectedNetworkByBlockchain[blockchain].name,
      onPress: () => {
        navigation.navigate('SettingsProtocolEditScreen', { blockchain })
      },
    }))
  }, [tCommon, navigation, selectedNetworkByBlockchain])

  return (
    <ScreenLayout.Root>
      <ScreenLayout.Header>
        <ScreenLayout.BackButton />
        <ScreenLayout.Title>{t('title')}</ScreenLayout.Title>
      </ScreenLayout.Header>
      <ScreenLayout.ViewContent>
        <FlatList data={data} renderItem={renderItem} ItemSeparatorComponent={Separator} />
      </ScreenLayout.ViewContent>
    </ScreenLayout.Root>
  )
}
