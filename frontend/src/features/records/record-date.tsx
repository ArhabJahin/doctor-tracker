const utcFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export function RecordDate({ value }: { value: string }) {
  return <time dateTime={value} className="whitespace-nowrap">{utcFormat.format(new Date(value))}</time>;
}
