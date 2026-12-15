import { BSUtilsHelper } from '@cityofzion/blockchain-service'
import { WalletKitHelper as BSWalletKitHelper } from '@cityofzion/bs-multichain'
import * as ExpoMinimizer from '@raulduartep/expo-minimizer'
import { type IWalletKit, WalletKit } from '@reown/walletkit'
import { Core } from '@walletconnect/core'
import { type IKeyValueStorage, KeyValueStorage } from '@walletconnect/keyvaluestorage'
import * as ExpoLinking from 'expo-linking'
import { Platform } from 'react-native'

import pkg from '../../package.json'
import { ConstantsHelper } from './ConstantsHelper'
import { EnvHelper } from './EnvHelper'
import { LoggerHelper } from './LoggerHelper'
import { StringHelper } from './StringHelper'

import type { TWalletConnectRedirectParams } from '@/types/helpers'

// WalletConnect's storage returns the raw string when a value fails to parse as JSON, and Core only checks `.length`
// before iterating it, so corrupted data (e.g. a truncated write) makes init throw on every app start. A string that
// starts with `{` or `[` can only be unparsable JSON (valid JSON would be returned parsed), so the key is dropped.
class SafeWalletConnectStorage implements IKeyValueStorage {
  #storage = new KeyValueStorage()

  getKeys() {
    return this.#storage.getKeys()
  }

  getEntries<T = unknown>() {
    return this.#storage.getEntries<T>()
  }

  setItem<T = unknown>(key: string, value: T) {
    return this.#storage.setItem(key, value)
  }

  removeItem(key: string) {
    return this.#storage.removeItem(key)
  }

  async getItem<T = unknown>(key: string) {
    const value = await this.#storage.getItem<T>(key)

    if (typeof value === 'string' && /^\s*[[{]/.test(value)) {
      LoggerHelper.sentry(new Error(`Corrupted WalletConnect storage key: ${key}`), {
        operation: 'getItem',
        where: 'SafeWalletConnectStorage',
      })

      await this.removeItem(key)

      return undefined
    }

    return value
  }
}

export abstract class WalletKitHelper extends BSWalletKitHelper {
  static kit: IWalletKit

  static async setup() {
    if (this.kit) return

    const core = new Core({
      projectId: EnvHelper.EXPO_PUBLIC_WALLET_CONNECT_PROJECT_ID,
      logger: 'silent',
      storage: new SafeWalletConnectStorage(),
    })

    this.kit = await WalletKit.init({
      core,
      metadata: {
        name: StringHelper.capitalize(pkg.name),
        description: pkg.description,
        url: ConstantsHelper.cozWebsiteUrl,
        icons: [`${ConstantsHelper.neonIconsUrl}/neon-logo/128x128.png`],
      },
    })
  }

  static async redirect({ metadata, navigation, fromDeeplink }: TWalletConnectRedirectParams) {
    navigation.navigate(
      'TabStack',
      {
        screen: 'DappConnectStack',
        params: {
          screen: 'DappConnectionsScreen',
        },
      },
      { pop: true }
    )

    if (fromDeeplink) {
      await BSUtilsHelper.wait(2000)

      if (Platform.OS === 'ios' && parseInt(Platform.Version) >= 17) {
        const redirect = metadata.redirect
        const redirectLink = redirect?.native || redirect?.universal

        if (redirectLink) {
          ExpoLinking.openURL(redirectLink)
        }
        return
      }

      ExpoMinimizer.goBackToPreviousApp()
    }
  }
}
