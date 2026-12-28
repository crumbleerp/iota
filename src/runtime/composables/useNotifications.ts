import { getCurrentInstance, type App } from 'vue'
import { createNotifications } from '../components/overlay/notification/Notification.utils'

const controllers = new WeakMap<App, ReturnType<typeof createNotifications>>()

/** Access the current Vue application's notification controller from setup. */
export function useNotifications(): ReturnType<typeof createNotifications> {
    const app = getCurrentInstance()?.appContext.app
    if (!app) throw new Error('Call useNotifications() in setup')
    const current = controllers.get(app)
    if (current) return current
    const controller = createNotifications()
    controllers.set(app, controller)
    return controller
}
