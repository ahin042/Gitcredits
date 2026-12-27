import type { CreditsTarget } from '../api/types.ts'

export function targetName({ owner, repository }: CreditsTarget): string {
  return repository === null ? owner : `${owner}/${repository}`
}
