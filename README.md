# Inventory Management Dashboard

A modern web-based Inventory Management Dashboard built using **Next.js**, **React**, and **Tailwind CSS**. This application allows users to efficiently manage inventory through a simple and responsive interface.

---

## Features

- Add, edit, delete, and view inventory items (CRUD operations)
- Responsive and user-friendly dashboard UI
- Real-time inventory updates
- Search and filter functionality
- Deployed on AWS for public access


## Product images

Existing product images remain read-only; a placeholder is shown if an image is
missing. Product creation and deletion now update inventory records only.
Anonymous browser-side S3 upload and deletion have been disabled because a
product name is not a reliable object-ownership identifier and public writes
cannot be authorized safely in the browser. A future image-upload feature
should use authenticated backend authorization and product-specific object
keys rather than enabling public bucket writes.
