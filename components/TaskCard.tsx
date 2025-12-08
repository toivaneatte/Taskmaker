"use client";

import { useRouter } from "next/navigation";

interface Task {
  id: string;
  title: string;
  description: string;
  price: number | null;
  date: string;
  time: string;
  address: string;
  status?: string;
  workerName?: string;
}

interface TaskCardProps {
  task: Task;
  onDelete?: (id: string) => void;
  onComplete?: (id: string) => void;
  showActions?: boolean;
  actionType?: "worker" | "customer" | "view-only";
}

export default function TaskCard({
  task,
  onDelete,
  onComplete,
  showActions = true,
  actionType = "view-only",
}: TaskCardProps) {
  const router = useRouter();

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case "open":
        return (
          <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold shadow-sm">
            ● Avoin
          </span>
        );
      case "assigned":
        return (
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold shadow-sm">
            ● Käynnissä
          </span>
        );
      case "completed":
        return (
          <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold shadow-sm">
            ✓ Valmis
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden group">
      {/* Header with status */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-4 flex justify-between items-start border-b border-indigo-100">
        <h3 className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
          {task.title}
        </h3>
        {task.status && getStatusBadge(task.status)}
      </div>

      {/* Content */}
      <div className="p-6 space-y-4">
        <p className="text-gray-600 leading-relaxed">{task.description}</p>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">📅</span>
            <div>
              <p className="text-xs text-gray-500 font-medium">Päivämäärä</p>
              <p className="text-sm font-semibold text-gray-900">{task.date}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-2xl">🕐</span>
            <div>
              <p className="text-xs text-gray-500 font-medium">Aika</p>
              <p className="text-sm font-semibold text-gray-900">{task.time}</p>
            </div>
          </div>
        </div>

        <div className="flex items-start space-x-2 pt-2">
          <span className="text-2xl">📍</span>
          <div className="flex-1">
            <p className="text-xs text-gray-500 font-medium">Sijainti</p>
            <p className="text-sm font-semibold text-gray-900">{task.address}</p>
          </div>
        </div>

        {/* Price */}
        {task.price && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border border-green-200">
            <p className="text-xs text-gray-600 font-medium mb-1">Palkka</p>
            <p className="text-3xl font-bold text-green-600">{task.price} €</p>
          </div>
        )}

        {/* Worker Info */}
        {task.workerName && (
          <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
            <p className="text-xs text-gray-600 font-medium mb-1">Työntekijä</p>
            <p className="text-sm font-semibold text-blue-900">{task.workerName}</p>
          </div>
        )}
      </div>

      {/* Actions */}
      {showActions && (
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex gap-3">
          <button
            onClick={() => router.push(`/task/${task.id}`)}
            className="flex-1 px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-semibold rounded-lg hover:from-indigo-600 hover:to-purple-600 shadow-md hover:shadow-lg transition-all"
          >
            Katso tarkemmin
          </button>

          {actionType === "customer" && onDelete && (
            <button
              onClick={() => onDelete(task.id)}
              className="px-4 py-2.5 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 shadow-md hover:shadow-lg transition-all"
            >
              Poista
            </button>
          )}

          {actionType === "worker" && onComplete && task.status === "assigned" && (
            <button
              onClick={() => onComplete(task.id)}
              className="px-4 py-2.5 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 shadow-md hover:shadow-lg transition-all"
            >
              Valmis
            </button>
          )}
        </div>
      )}
    </div>
  );
}
