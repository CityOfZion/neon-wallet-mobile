import React, { useEffect, useRef, useState } from 'react'

import * as Application from 'expo-application'
import { useTranslation } from 'react-i18next'
import type { ScrollView } from 'react-native'
import { Text, TouchableOpacity, View } from 'react-native'

import { AccordionMenuButton } from '@/components/AccordionMenuButton'
import { MenuButton } from '@/components/MenuButton'
import { Separator } from '@/components/Separator'

import { ConstantsHelper } from '@/helpers/ConstantsHelper'
import { CrispHelper } from '@/helpers/CrispHelper'
import { LinkHelper } from '@/helpers/LinkHelper'

import { useMount } from '@/hooks/useMount'

import { ScreenLayout } from '@/layouts/ScreenLayout'

import MdCircle from '@/assets/images/md-circle.svg'
import TbFileDescription from '@/assets/images/tb-file-description.svg'
import TbFileImport from '@/assets/images/tb-file-import.svg'
import TbHelp from '@/assets/images/tb-help.svg'
import TbSettings from '@/assets/images/tb-settings.svg'
import TbUsers from '@/assets/images/tb-users.svg'
import WalletIcon from '@/assets/images/wallet-icon.svg'

import packageJson from '../../../../package.json'

import type { TMoreStackScreenProps } from '@/types/stacks'

const MenuButtonHelpBullet = () => (
  <View className="size-6 items-center justify-center">
    <MdCircle aria-hidden className="size-2 text-yellow" />
  </View>
)

export const MoreScreen = ({ navigation, route }: TMoreStackScreenProps<'MoreScreen'>) => {
  const [helpAccordionOpen, setHelpAccordionOpen] = useState(route.params?.isHelpAccordionOpen || false)
  const scrollRef = useRef<ScrollView>(null)

  const textToImport = route.params?.textToImport

  const { t } = useTranslation('screens', { keyPrefix: 'more' })

  const handlePressContacts = () => {
    navigation.navigate('ContactsScreen')
  }

  const handlePressCreateWallet = () => {
    navigation.navigate('CreateWalletStep1Screen')
  }

  const handlePressImportKey = () => {
    navigation.navigate('ImportScreen')
  }

  const handlePressSettings = () => {
    navigation.navigate('SettingsScreen')
  }

  const handlePressVersion = () => {
    navigation.navigate('ChangelogModal')
  }

  const handlePressPrivacyPolicy = () => {
    LinkHelper.open(ConstantsHelper.cozPrivacyPolicyLink)
  }

  const handlePressLiveSupport = () => {
    CrispHelper.show()
  }

  const handlePressDiscord = () => {
    LinkHelper.open(ConstantsHelper.cozDiscordUrl)
  }

  useMount(() => {
    if (helpAccordionOpen) {
      scrollRef.current?.scrollToEnd({ animated: true })

      return
    }

    scrollRef.current?.scrollTo({ x: 0, y: 0, animated: true })
  }, [helpAccordionOpen])

  useEffect(() => {
    if (!textToImport) return

    const data = textToImport

    navigation.setParams({ textToImport: undefined })
    navigation.navigate('ImportScreen', { data })
  }, [textToImport, navigation])

  return (
    <ScreenLayout.Root>
      <ScreenLayout.Header>
        <ScreenLayout.Title>{t('title')}</ScreenLayout.Title>
      </ScreenLayout.Header>
      <ScreenLayout.ScrollContent ref={scrollRef} contentContainerClassName="justify-between px-0">
        <View>
          <MenuButton
            label={t('contactsButtonLabel')}
            className="px-3.5"
            rightElement={undefined}
            leftElement={<TbUsers aria-hidden className="text-neon" />}
            onPress={handlePressContacts}
          />

          <Separator containerClassName="px-2.5" />

          <MenuButton
            label={t('createWalletButtonLabel')}
            className="px-3.5"
            rightElement={undefined}
            leftElement={<WalletIcon aria-hidden className="text-neon" />}
            onPress={handlePressCreateWallet}
          />

          <Separator containerClassName="px-2.5" />

          <MenuButton
            label={t('importButtonLabel')}
            className="px-3.5"
            rightElement={undefined}
            leftElement={<TbFileImport aria-hidden className="text-neon" />}
            onPress={handlePressImportKey}
          />

          <Separator containerClassName="px-2.5" />

          <MenuButton
            label={t('settingsButtonLabel')}
            className="px-3.5"
            rightElement={undefined}
            leftElement={<TbSettings aria-hidden className="text-neon" />}
            onPress={handlePressSettings}
          />

          <Separator containerClassName="px-2.5" />

          <MenuButton
            label={t('privatePolicyButtonLabel')}
            className="px-3.5"
            rightElement={undefined}
            leftElement={<TbFileDescription aria-hidden className="text-neon" />}
            onPress={handlePressPrivacyPolicy}
          />

          <Separator containerClassName="px-2.5" />

          <AccordionMenuButton
            label={t('helpButtonLabel')}
            className="px-3.5"
            leftElement={<TbHelp aria-hidden className="text-yellow" />}
            open={helpAccordionOpen}
            onOpenChange={setHelpAccordionOpen}
          >
            <MenuButton
              label={t('liveSupportButtonLabel')}
              className="px-3.5"
              leftElement={<MenuButtonHelpBullet />}
              onPress={handlePressLiveSupport}
            />

            <MenuButton
              label={t('discordButtonLabel')}
              className="px-3.5"
              leftElement={<MenuButtonHelpBullet />}
              onPress={handlePressDiscord}
            />
          </AccordionMenuButton>
        </View>

        <TouchableOpacity activeOpacity={0.6} onPress={handlePressVersion} className="mt-3.5 px-3.5">
          <Text className="text-left text-sm text-white" numberOfLines={1}>
            {`v${packageJson.version}-${Application.nativeBuildVersion}`}
          </Text>
        </TouchableOpacity>
      </ScreenLayout.ScrollContent>
    </ScreenLayout.Root>
  )
}
