# Container

Center page content and share responsive gutters between sections. A single container keeps the heading and content aligned at every breakpoint.

## Usage

```vue
<UIContainer as="main" class="grid gap-5 py-8">
    <UITitle as="h1" size="lg" title="Environments" />
    <div class="grid gap-4 sm:grid-cols-2">
        <UICard title="Production" description="Frankfurt" />
        <UICard title="Staging" description="Amsterdam" />
    </div>
</UIContainer>
```

## Reading width

Override `--ui-container` locally to narrow one section while retaining the page gutters.

```vue
<UIContainer as="section" style="--ui-container: 42rem" class="py-8">
    <UITitle as="h2" title="Revision 42" description="Production release notes" />
</UIContainer>
```

## Implementation notes

- Use `as` to choose an appropriate landmark. Avoid nesting main elements.
- Set vertical spacing through `class`. Reserve `theme.base` for layout overrides such as removing gutters when the child provides its own padding.
