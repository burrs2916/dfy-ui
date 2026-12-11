import type { App } from 'vue'
import { Icon } from './Icon'
import { ProductIcon } from './ProductIcon'

export const setupGlobCom = (app: App<Element>): void => {
  app.component('Icon', Icon)
  app.component('ProductIcon', ProductIcon)
}
