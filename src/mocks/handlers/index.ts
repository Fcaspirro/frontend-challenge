import { realtimeHandler } from '../realtime/server'
import { accountHandlers } from './account'
import { authHandlers } from './auth'
import { cartHandlers } from './cart'
import { catalogHandlers } from './catalog'
import { controlHandlers } from './control'
import { favoritesHandlers } from './favorites'
import { orderHandlers } from './orders'

export const handlers = [
  ...catalogHandlers,
  ...cartHandlers,
  ...authHandlers,
  ...favoritesHandlers,
  ...orderHandlers,
  ...accountHandlers,
  ...controlHandlers,
  realtimeHandler,
]
