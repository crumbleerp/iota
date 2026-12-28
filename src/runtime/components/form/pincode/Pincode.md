# Pincode

Collect a short verification code across linked cells. Bind an array and keep the cells in order when joining the code so leading zeroes survive.

## Usage

```vue
<script setup lang="ts">
    const code = ref<(number | undefined)[]>([])
</script>

<template>
    <UIFieldForm label="Verification code" name="code" required>
        <UIPincode v-model="code" type="number" :length="6" :separator="3" otp />
    </UIFieldForm>
</template>
```

## Masked text code

Use text mode for letters and digits. The separator positions affect the display only. Supply `#separator` to replace the default divider.

```vue
<UIFieldForm label="Recovery code">
    <UIPincode type="text" :length="8" :separator="[4]" mask>
        <template #separator><UIIcon name="minus" :size="16" /></template>
    </UIPincode>
</UIFieldForm>
```

## Form model

Each cell uses Field. The entire code is stored as one array at the given name.

```vue
<UIForm v-model="account">
    <UIPincode name="verification.code" :length="6" otp />
</UIForm>
```

## Implementation notes

- `otp` enables one-time code suggestions. `mask` obscures the entered characters.
- `@complete` reports the filled array. Verify the code in the owning form and report errors against its field name.
- Bind `loading` while verifying. It disables editing and marks the control busy without clearing the cells.

## Prefix and suffix

`prefix` and `suffix` stay visible outside the value. Neither is submitted with the form.

```vue
<UIPincode prefix="ID" suffix="OTP" aria-label="Pincode" />
```
