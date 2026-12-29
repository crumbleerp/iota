import { defineComponent, h, onUnmounted } from 'vue'
import { useNotifications } from '../../../composables/useNotifications'
import UIButton from '../../element/button/Button.vue'
import { NOTIFICATION_POSITIONS } from './NotificationGroup.const'
import Group from './NotificationGroup.vue'
import type { Notification } from '../notification/Notification.types'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const methods = {
    task(fail: boolean) {
        return new Promise<string>((resolve, reject) => {
            setTimeout(() => fail ? reject(new Error('Timeout')) : resolve('Revision 42'), 1500)
        })
    },
    button(label: string, onClick: () => void) {
        return h(UIButton, { label, onClick, size: 'sm', variant: 'outline' })
    },
}
const meta = {
    title: 'Overlay/NotificationGroup',
    component: Group,
    args: { position: 'bottom-right', duration: 5000, max: 5, expand: true, pauseOnInteraction: true, progress: true },
    argTypes: { position: { control: 'select', options: NOTIFICATION_POSITIONS } },
    render: (args, context) => defineComponent({
        setup() {
            const controller = useNotifications()
            const mode = context.parameters.example
            let count = 0
            const actions = {
                show() {
                    const options: Notification.Options = { icon: 'bell', title: 'Deployment queued', description: `Revision ${ ++count } will deploy to Frankfurt.` }
                    if (mode === 'deduplicate') options.id = 'deployment'
                    if (mode === 'callback') options['onUpdate:open'] = actions.dismiss
                    controller.add(options)
                },
                dismiss() {
                    controller.add({ title: 'Notification dismissed', duration: 2000, icon: 'check', color: 'success' })
                },
                update() {
                    const entry = controller.notifications.value[0]
                    if (entry) controller.update(entry.id, { title: 'Deployment complete', description: 'All checks passed.', icon: 'check', color: 'success' })
                },
                remove() {
                    const entry = controller.notifications.value[0]
                    if (entry) controller.remove(entry.id)
                },
                async deploy(fail: boolean) {
                    try {
                        await controller.promise(methods.task(fail), {
                            loading: 'Deploying to Frankfurt',
                            success: revision => `${revision } is live`,
                            error: 'Deployment failed',
                        })
                    } catch {
                        // The notification already presents the failure.
                    }
                },
            }
            onUnmounted(controller.clear)
            return () => h('div', { class: ['flex flex-wrap justify-center gap-2 p-4', args.position?.startsWith('top') ? 'self-end' : 'self-start'] }, [
                mode === 'promise'
                    ? [methods.button('Deploy', () => actions.deploy(false)), methods.button('Simulate failure', () => actions.deploy(true))]
                    : methods.button('Show notification', actions.show),
                mode === 'controller' && methods.button('Update first', actions.update),
                mode === 'controller' && methods.button('Remove first', actions.remove),
                methods.button('Clear', controller.clear),
                h(Group, args),
            ])
        },
    }),
} satisfies Meta<typeof Group>

/** Manage transient messages in a shared Container. */
export default meta

/** Add multiple messages and clear the queue. */
export const Default: StoryObj<typeof meta> = {}
/** Update or remove a notification by its id. */
export const Controller: StoryObj<typeof meta> = { parameters: { example: 'controller' }, args: { duration: 0 } }
/** Switch between six viewport positions in Controls. */
export const Position: StoryObj<typeof meta> = { args: { position: 'top-center' } }
/** Set a common lifetime in milliseconds. */
export const Duration: StoryObj<typeof meta> = { args: { duration: 2500 } }
/** Keep counting down while the pointer is over the message. */
export const DisablePause: StoryObj<typeof meta> = { args: { pauseOnInteraction: false } }
/** Queue a third notification until one of the two visible messages closes. */
export const Max: StoryObj<typeof meta> = { args: { max: 2, duration: 0 } }
/** Add several notifications and hover or focus the stack to expand it. */
export const Stacked: StoryObj<typeof meta> = { args: { expand: false, duration: 0 } }
/** Reuse an id to refresh a message in place. */
export const Deduplicated: StoryObj<typeof meta> = { parameters: { example: 'deduplicate' } }
/** Show a confirmation after dismissal. */
export const WithCallback: StoryObj<typeof meta> = { parameters: { example: 'callback' } }
/** Replace the loading message when a task resolves or rejects. */
export const WithPromise: StoryObj<typeof meta> = { parameters: { example: 'promise' } }
/** Center the stack and customize its width. */
export const Theme: StoryObj<typeof meta> = { args: { position: 'bottom-center', theme: { list: 'max-w-lg gap-2' } } }
