import type { ComponentInternalInstance, Ref } from 'vue'

/** Scope model ownership to each mounted form, including teleported controls. */
export const FORM_MODELS = new WeakMap<ComponentInternalInstance, Ref<Record<string, unknown>>>()
