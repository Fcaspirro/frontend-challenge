import { http, HttpResponse } from 'msw'
import { getScenario } from '../config'
import { commit, db, findNft } from '../db/database'
import { apiError, apiPath, withNetwork } from '../http'
import { requireUser } from '../services/auth'
import { requireNft, toSummary } from '../services/nfts'

function favoritesOf(userId: string) {
  const ids = db().favorites[userId] ?? []
  return ids.flatMap((id) => {
    const nft = findNft(id)
    return nft ? [toSummary(nft)] : []
  })
}

function failure() {
  return apiError(500, 'INTERNAL_ERROR', 'Não foi possível atualizar seus favoritos.')
}

export const favoritesHandlers = [
  http.get(
    apiPath('/favorites'),
    withNetwork(({ request }) => {
      const user = requireUser(request)
      return HttpResponse.json({ items: favoritesOf(user.id) })
    }),
  ),

  http.put(
    apiPath('/favorites/:nftId'),
    withNetwork(({ request, params }) => {
      const user = requireUser(request)
      const nft = requireNft(String(params.nftId))
      if (getScenario().favoritesFailure) return failure()

      const current = db().favorites[user.id] ?? []
      db().favorites[user.id] = current.includes(nft.id) ? current : [nft.id, ...current]
      commit()

      return HttpResponse.json({ items: favoritesOf(user.id) })
    }),
  ),

  http.delete(
    apiPath('/favorites/:nftId'),
    withNetwork(({ request, params }) => {
      const user = requireUser(request)
      if (getScenario().favoritesFailure) return failure()

      db().favorites[user.id] = (db().favorites[user.id] ?? []).filter((id) => id !== params.nftId)
      commit()

      return HttpResponse.json({ items: favoritesOf(user.id) })
    }),
  ),
]
