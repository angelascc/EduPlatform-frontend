export function CollectionState({
  state,
}: {
  state: { error: string; reload: () => void };
}) {
  return state.error ? (
    <div role="alert" className="text-sm text-red-800">
      {state.error}{" "}
      <button
        type="button"
        className="font-semibold underline"
        onClick={state.reload}
      >
        Reintentar
      </button>
    </div>
  ) : (
    <p role="status" className="text-sm text-muted">
      Cargando…
    </p>
  );
}
