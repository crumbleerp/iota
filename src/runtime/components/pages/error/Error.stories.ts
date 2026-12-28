import { h } from 'vue'
import ErrorPage from '../../../../../app/error.vue'
import UIButton from '../../element/button/Button.vue'
import UIIcon from '../../element/icon/Icon.vue'
import UIError from './Error.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { createError } from '#app'

const Page = UIError<UI.Icon.Name>
const meta = {
    title: 'Pages/Error',
    component: Page,
    args: {
        error: { statusCode: 404, statusMessage: 'Page not found', message: 'Check the address or return to the dashboard.' },
        redirect: '/', clear: true,
    },
    argTypes: {
        error: { control: 'object' },
        clear: { control: 'boolean' },
        redirect: { control: 'text' },
        icon: { control: 'select', options: ['search', 'lock', 'server', 'folder-search'] },
    },
    render: args => () => h(Page, { ...args, class: 'min-h-0' }),
} satisfies Meta<typeof Page>

/** Preview full-page errors with a recovery action. */
export default meta

/** Pass the status code, heading and public message from Nuxt. */
export const Default: StoryObj<typeof meta> = {}

/** Use the status and statusText fields from a response. */
export const Error: StoryObj<typeof meta> = {
    args: { error: { status: 503, statusText: 'Service unavailable', message: 'Try opening this page again in a few minutes.' } },
}

/** Place a kit icon next to the status code. */
export const Icon: StoryObj<typeof meta> = {
    args: { icon: 'lock', error: { statusCode: 403, statusMessage: 'Access denied', message: 'Ask the project owner for access.' } },
}

/** Customize the recovery button with Button props. */
export const Clear: StoryObj<typeof meta> = { args: { clear: { label: 'Back to dashboard', icon: 'arrow-left', variant: 'outline', color: 'neutral' } } }

/** Hide the recovery action on a standalone message. */
export const WithoutClear: StoryObj<typeof meta> = { args: { clear: false } }

/** Clear the Nuxt error and redirect to the component catalog. */
export const Redirect: StoryObj<typeof meta> = { args: { redirect: '/docs/components/', clear: { label: 'View components', icon: 'folder' } } }

/** Render the application error page with a safe public message. */
export const WithinErrorPage: StoryObj<typeof meta> = {
    render: args => () => h(ErrorPage, { class: 'min-h-0', error: createError({ statusCode: args.error?.statusCode ?? 404, message: 'Internal diagnostic' }) }),
}

/** Replace the icon, code, heading, message and recovery action. */
export const Slots: StoryObj<typeof meta> = {
    render: args => () => h(Page, { ...args, class: 'min-h-0' }, {
        leading: () => h(UIIcon, { name: 'server', size: 40 }),
        statusCode: () => '503',
        statusMessage: () => 'Dashboard offline',
        message: () => 'The dashboard is under maintenance. Your projects are still running.',
        links: ({ clear }: { clear: () => Promise<void> }) => h(UIButton, { label: 'Try again', icon: 'refresh-cw', loading: 'auto', onClick: clear }),
    }),
}

/** Adjust local typography and alignment with theme slots. */
export const Theme: StoryObj<typeof meta> = {
    args: { theme: { wrapper: 'items-center text-center', statusCode: 'text-default', statusMessage: 'sm:text-4xl' } },
}
