import cloudinary from '../config/cloudinary.js'

const ensureCloudinaryConfigured = () => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
    process.env

  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw Object.assign(
      new Error(
        'Image upload service is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in the backend environment.',
      ),
      { status: 503 },
    )
  }
}

const logCloudinaryError = (context, error) => {
  // Log only safe diagnostic fields. Never log credentials, secrets, tokens, or file contents.
  const details = {
    context,
    message: error?.message,
    http_code: error?.http_code,
    name: error?.name,
    responseData: error?.response?.data,
    cldError: error?.response?.headers?.['x-cld-error'],
    errorBody: error?.error,
  }

  console.error('[cloudinary]', JSON.stringify(details))
}

const toUploadError = (error, context) => {
  logCloudinaryError(context, error)

  const status =
    typeof error?.http_code === 'number' && error.http_code >= 400 && error.http_code < 600
      ? error.http_code
      : 502

  const wrapped = new Error(error?.message || 'Image upload failed')
  wrapped.status = status
  wrapped.name = error?.name || wrapped.name
  wrapped.http_code = error?.http_code
  wrapped.response = error?.response
    ? {
        data: error.response.data,
        headers: error.response.headers
          ? { 'x-cld-error': error.response.headers['x-cld-error'] }
          : undefined,
      }
    : undefined
  wrapped.error = error?.error
  wrapped.cause = error

  return wrapped
}

export function uploadProfileImage(buffer) {
  ensureCloudinaryConfigured()

  return new Promise((resolve, reject) => {
    try {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'smarttask/profiles',
          resource_type: 'image',
        },
        (error, result) => {
          if (error) return reject(toUploadError(error, 'uploadProfileImage'))
          return resolve(result)
        },
      )

      stream.end(buffer)
    } catch (error) {
      reject(toUploadError(error, 'uploadProfileImage'))
    }
  })
}

export async function deleteProfileImage(publicId) {
  if (!publicId) return null

  ensureCloudinaryConfigured()

  try {
    return await cloudinary.uploader.destroy(publicId, { resource_type: 'image' })
  } catch (error) {
    throw toUploadError(error, 'deleteProfileImage')
  }
}
