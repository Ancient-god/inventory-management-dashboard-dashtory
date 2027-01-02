"use client";

import Header from "@/app/(components)/Header";
import { useAppDispatch, useAppSelector } from "@/app/redux";
import { setIsDarkMode, setIsSidebarCollapsed } from "@/state";

const Settings = () => {
  const dispatch = useAppDispatch();
  const { isDarkMode, isSidebarCollapsed } = useAppSelector(state => state.global);

  return (
    <section className="w-full" aria-labelledby="settings-heading">
      <div id="settings-heading"><Header name="Display Settings" /></div>
      <p className="mt-2 text-gray-600">These preferences are saved in this browser.</p>
      <div className="mt-5 rounded-lg bg-white shadow-md divide-y divide-gray-200">
        <label className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer">
          <span>
            <span className="block font-semibold">Dark mode</span>
            <span className="text-gray-600">Use a darker dashboard color scheme.</span>
          </span>
          <input
            type="checkbox"
            className="h-5 w-5 shrink-0 accent-blue-600"
            checked={isDarkMode}
            onChange={(event) => dispatch(setIsDarkMode(event.target.checked))}
          />
        </label>

        <label className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer">
          <span>
            <span className="block font-semibold">Collapse navigation</span>
            <span className="text-gray-600">Keep the sidebar compact.</span>
          </span>
          <input
            type="checkbox"
            className="h-5 w-5 shrink-0 accent-blue-600"
            checked={isSidebarCollapsed}
            onChange={(event) => dispatch(setIsSidebarCollapsed(event.target.checked))}
          />
        </label>
      </div>
      <p className="mt-5 text-sm text-gray-500">
        Account profile and notification preferences are not connected to a backend.
      </p>
    </section>
  );
};
export default Settings;
