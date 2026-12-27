const timeZone = "America/Santiago";

export const fechaCorta = new Intl.DateTimeFormat("es-CL", {
  timeZone, day: "2-digit", month: "short",
});
export const dia = new Intl.DateTimeFormat("es-CL", {
  timeZone, dateStyle: "long",
});
export const hora = new Intl.DateTimeFormat("es-CL", {
  timeZone, timeStyle: "short", hourCycle: "h23",
});
