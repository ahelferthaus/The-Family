interface Avatar {
  src: string;
  name: string;
  color?: string;
}

interface AvatarStackProps {
  avatars: Avatar[];
  size?: number;
  max?: number;
  className?: string;
}

export default function AvatarStack({ avatars, size = 28, max = 4, className = '' }: AvatarStackProps) {
  const displayAvatars = avatars.slice(0, max);
  const remaining = avatars.length - max;

  return (
    <div className={`flex items-center ${className}`}>
      {displayAvatars.map((avatar, i) => (
        <div
          key={i}
          className="rounded-full border-2 border-white overflow-hidden flex-shrink-0"
          style={{
            width: size,
            height: size,
            marginLeft: i > 0 ? -size / 4 : 0,
            zIndex: displayAvatars.length - i,
            backgroundColor: avatar.color || '#EFEFEF',
          }}
          title={avatar.name}
        >
          {avatar.src ? (
            <img
              src={avatar.src}
              alt={avatar.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center text-white text-[10px] font-medium"
              style={{ backgroundColor: avatar.color || '#6B6B6B' }}
            >
              {avatar.name.charAt(0)}
            </div>
          )}
        </div>
      ))}
      {remaining > 0 && (
        <div
          className="rounded-full border-2 border-white bg-border-light flex items-center justify-center text-[10px] text-text-secondary font-medium flex-shrink-0"
          style={{
            width: size,
            height: size,
            marginLeft: -size / 4,
          }}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
}
