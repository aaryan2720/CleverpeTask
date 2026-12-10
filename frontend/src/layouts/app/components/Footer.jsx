export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[#E2E8F0] bg-[#FFFFFF] px-6 py-4">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 text-xs text-[#64748B] sm:flex-row">
        <p>© {new Date().getFullYear()} CleverPe Admin Portal · Team B</p>
        <p>Internal Operations &amp; Merchant Financing Workspace</p>
      </div>
    </footer>
  );
}
