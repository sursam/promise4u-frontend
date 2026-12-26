declare module 'vanillajs-datepicker/Datepicker' {
  export default class Datepicker {
    constructor(element: HTMLElement, options?: Record<string, unknown>);
    setOptions(options: Record<string, unknown>): void;
    setDate(...args: any[]): void;
    show(): void;
    destroy(): void;
  }
}
