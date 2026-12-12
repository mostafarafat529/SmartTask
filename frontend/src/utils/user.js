export function normalizeUser(user) {
  if (!user) return null

  const avatarUrl =
    user.avatarUrl ||
    user.profileImageUrl ||
    user.profileImage?.url ||
    ''

  return {
    id: user.id || user._id || '',
    name: user.name || 'User',
    email: user.email || '',
    avatarUrl,
    profileImage: {
      url: user.profileImage?.url || avatarUrl,
      publicId: user.profileImage?.publicId || '',
    },
  }
}

export function getUserInitials(user) {
  const name = user?.name?.trim()

  if (!name) return '?'

  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export function getFirstName(user) {
  const name = user?.name?.trim()

  return name ? name.split(/\s+/)[0] : 'there'
}
