export default function MaintenancePage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-6 text-foreground">
      <div className="max-w-md text-center">
        <h1 className="text-[22px] tracking-tight">Maintenance</h1>
        <p className="mt-2 text-[13px] text-muted-foreground">
          Deckva is temporarily unavailable. Staff can still open the admin console.
        </p>
      </div>
    </main>
  );
}
