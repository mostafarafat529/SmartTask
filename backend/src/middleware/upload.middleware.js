import multer from 'multer'

const MAX_FILE_SIZE = 5 * 1024 * 1024
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const PROFILE_IMAGE_FIELD = 'profileImage'

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return cb(
        Object.assign(new Error('Only JPEG, PNG, and WEBP images are allowed'), {
          status: 400,
        }),
      )
    }

    return cb(null, true)
  },
})

export function uploadProfilePhoto(req, res, next) {
  upload.single(PROFILE_IMAGE_FIELD)(req, res, (error) => {
    if (!error) return next()

    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'Profile image must be 5 MB or smaller',
          data: {},
        })
      }

      return res.status(400).json({
        success: false,
        message: error.message || 'Invalid image upload',
        data: {},
      })
    }

    if (error?.status === 400) {
      return res.status(400).json({
        success: false,
        message: error.message,
        data: {},
      })
    }

    return next(error)
  })
}
