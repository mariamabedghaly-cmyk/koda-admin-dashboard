
export default function UserCard({card}) {
    const {Icon,count,title}=card
  return (
    <div className="p-6 rounded-xl bg-card flex justify-between items-center shadow-md">
        <div className="flex flex-col gap-1">
            <span className="text-sm text-text-secondary">{title}</span>
            <h3 className="text-3xl font-bold text-text">{count}</h3>
        </div>
        <div className="bg-cyan text-white p-2 rounded-xl">
            <Icon/>
        </div>
    </div>
  )
}
