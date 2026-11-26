import { getAvatarColor, getInitials } from '../../utils/dateUtils'

export default function AvatarInitials({ name, size = 36 }) {
  const initials = getInitials(name)
  const bg = getAvatarColor(name)

  return (
    <div
      className="avatar-initials"
      style={{
        width: size,
        height: size,
        minWidth: size,
        backgroundColor: bg,
        fontSize: Math.round(size * 0.36),
      }}
      aria-hidden="true"
    >
      {initials}
    </div>
  )
}
