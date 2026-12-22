import type { TBSServiceName } from '@cityofzion/bs-multichain'

import { BlockchainIcon } from '@/components/BlockchainIcon'
import type { TButtonProps } from '@/components/Button'
import { Button } from '@/components/Button'

import { StyleHelper } from '@/helpers/StyleHelper'

type TProps = Omit<TButtonProps, 'leftElement'> & {
  label: string
  address?: string | null
  blockchain?: TBSServiceName | null
  error?: boolean
}

export const ActionAddressButton = ({ label, className, address, blockchain, error, ...props }: TProps) => (
  <Button
    label={address || label}
    variant="contained-darker"
    className={StyleHelper.mergeStyles('h-11 w-32', { 'bg-gray-300/15': !!address }, className)}
    style={{ boxShadow: undefined }}
    contentProps={address ? { className: 'px-2 gap-2' } : undefined}
    labelProps={
      address
        ? { className: StyleHelper.mergeStyles('text-white', { 'text-pink': error }), ellipsizeMode: 'middle' }
        : undefined
    }
    leftElement={
      blockchain ? <BlockchainIcon blockchain={blockchain} className="ml-2 size-3.5 text-gray-300" /> : undefined
    }
    {...props}
  />
)
