"use client";

import Link from "next/link";

export default function HeaderDashboardButton() {
  return (
    <div className="absolute top-4 left-4">
      <Link
        href="/dashboard"
        className="px-4 py-2 bg-gray-800 text-white rounded shadow hover:bg-gray-900 transition"
      >
        Etusivulle
      </Link>
    </div>
  );
}
