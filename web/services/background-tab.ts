// Firefox opens a modified click in a background tab, Chrome still switches to the new one.
// Both modifiers, because macOS reacts to meta and other systems to ctrl.
export class BackgroundTab {
  static follow(link: HTMLAnchorElement): void {
    link.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey: true, metaKey: true }),
    );
  }

  static open(url: string): void {
    const link = document.createElement("a");

    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    // Firefox ignores modified clicks on links outside of the document
    document.body.append(link);
    BackgroundTab.follow(link);
    link.remove();
  }
}
