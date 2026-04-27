# ImagePreview Component

A reusable React component that displays images with a hover effect and opens a dialog for full-size preview when clicked.

## Features

- ✨ Hover effect with smooth transitions
- 🔍 Click to view full-size image in a dialog
- 🎨 Customizable styling
- 📱 Responsive and mobile-friendly
- ⚡ Optional hover trigger (auto-open on hover)
- 🎯 Accessible with proper ARIA labels

## Installation

The component is already installed in your project at:

```
components/custom/ImagePreview.tsx
```

## Usage

### Basic Usage

```tsx
import { ImagePreview } from "@/components/custom";

function MyComponent() {
  return (
    <ImagePreview
      src="https://example.com/image.jpg"
      alt="Description of image"
      className="w-full"
    />
  );
}
```

### With Custom Styling

```tsx
<ImagePreview
  src="/path/to/image.png"
  alt="Product showcase"
  className="w-full rounded-lg"
  previewClassName="max-w-7xl"
/>
```

### Without Hover Icon

```tsx
<ImagePreview
  src="/path/to/image.png"
  alt="Product showcase"
  className="w-full"
  showIcon={false}
/>
```

### Auto-open on Hover (Experimental)

```tsx
<ImagePreview
  src="/path/to/image.png"
  alt="Product showcase"
  className="w-full"
  triggerOnHover={true}
/>
```

## Props

| Prop               | Type      | Default      | Description                                   |
| ------------------ | --------- | ------------ | --------------------------------------------- |
| `src`              | `string`  | **required** | Image source URL                              |
| `alt`              | `string`  | **required** | Alternative text for the image                |
| `className`        | `string`  | `undefined`  | CSS classes for the container                 |
| `previewClassName` | `string`  | `undefined`  | CSS classes for the preview dialog            |
| `showIcon`         | `boolean` | `true`       | Show/hide the maximize icon on hover          |
| `triggerOnHover`   | `boolean` | `false`      | Auto-open preview on hover (with 300ms delay) |

## Examples in Your Project

The ImagePreview component is already being used in:

- `app/user/getting-started/_components/EntityTab.tsx` - Field type examples
- `app/user/getting-started/_components/DatabaseTab.tsx` - Database creation guide
- `app/user/getting-started/_components/DataTab.tsx` - Data management screenshots
- `app/user/getting-started/_components/ApiTab.tsx` - API documentation images
- `app/user/getting-started/_components/AdvancedTab.tsx` - Advanced features showcase

## Customization

### Hover Overlay

The hover overlay is automatically displayed when you hover over the image. You can customize it by modifying the component or passing custom styles via `className`.

### Preview Dialog Size

Control the preview dialog size using the `previewClassName` prop:

```tsx
<ImagePreview
  src="/large-image.jpg"
  alt="Large diagram"
  previewClassName="max-w-[90vw] max-h-[90vh]"
/>
```

## Notes

- The component uses Radix UI Dialog for the preview modal
- Hover effects use Tailwind CSS transitions
- The maximize icon is from lucide-react
- Images are automatically scaled to fit the viewport in preview mode
- The component includes a debounced hover trigger to prevent accidental opens
