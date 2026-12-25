// A pretend shell with the same rules as my /dev/secret driver:
// - Writing claims an empty secret. If it's already full, you get "No space left on device".
// - Only the owner can read it. Anyone else gets "Permission denied".
// - Once the owner has read it, it's erased.

const HELP = [
  "cat /dev/secret            read the secret",
  'echo "hi" > /dev/secret    write a secret',
  "su NAME                    become someone else",
  "whoami, clear, help",
];

for (const game of document.querySelectorAll('[data-game="secret"]')) {
  const output = game.querySelector(".terminal-output");
  const form = game.querySelector("form");
  const input = game.querySelector("input");
  const history = [];
  let historyIndex = 0;

  let user = "guest";
  let secret = {
    owner: "luke",
    text: "Sit still on the home page for 10 seconds and the compass will give up on you.",
  };

  function print(text, className) {
    const row = document.createElement("div");
    row.textContent = text;
    if (className) row.className = className;
    output.append(row);
    output.scrollTop = output.scrollHeight;
  }

  function readSecret() {
    if (!secret) return [];
    if (secret.owner !== user) return ["cat: /dev/secret: Permission denied"];
    const { text } = secret;
    secret = null;
    return [text];
  }

  function writeSecret(text) {
    if (secret) return ["cannot create /dev/secret: No space left on device"];
    secret = { owner: user, text };
    return [];
  }

  function run(line) {
    const write = line.match(/^echo\s+(.*?)\s*>\s*\/dev\/secret$/i);
    if (write) return writeSecret(write[1].replace(/^(["'])(.*)\1$/, "$2"));

    const [command, ...args] = line.split(/\s+/);
    switch (command.toLowerCase()) {
      case "cat":
        if (args[0]?.toLowerCase() === "/dev/secret") return readSecret();
        return [`cat: ${args[0] ?? "nothing"}: No such file or directory`];
      case "echo":
        return [args.join(" ").replace(/^(["'])(.*)\1$/, "$2")];
      case "su":
        user = (args[0] ?? "root").toLowerCase();
        return user === "luke" ? ["No password? I should really fix that."] : [];
      case "whoami":
        return [user];
      case "ls":
        return ["/dev/secret"];
      case "sudo":
        return ["Nice try."];
      case "clear":
        output.replaceChildren();
        return [];
      case "help":
        return HELP;
      default:
        return [`${command}: not found. Try "help".`];
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const line = input.value.trim();
    input.value = "";
    if (!line) return;
    history.push(line);
    historyIndex = history.length;
    print(`$ ${line}`, "typed");
    for (const text of run(line)) print(text);
  });

  input.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    historyIndex += event.key === "ArrowUp" ? -1 : 1;
    historyIndex = Math.max(0, Math.min(history.length, historyIndex));
    input.value = history[historyIndex] ?? "";
  });

  print("$ cat /dev/secret", "typed");
  print("cat: /dev/secret: Permission denied");
  print('Type "help" if you want to try something else.');
}
