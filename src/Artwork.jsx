import Sculpture from './Sculpture'
import Users from 'lucide-solid/icons/users-round'
import ArrowUpRight from 'lucide-solid/icons/arrow-up-right'
import X from 'lucide-solid/icons/x'
import Expand from 'lucide-solid/icons/expand'

export function Portrait() {
  let dialog
  return (
    <>
      <button class="portrait" aria-label="Enlarge portrait of Aryan Kaul" onClick={() => dialog.showModal()}>
        <img src="./aryan.webp" width="1086" height="1448" alt="Aryan Kaul" />
        <span>
          <Expand size={16} />
        </span>
      </button>
      <dialog
        class="lightbox"
        aria-label="Portrait of Aryan Kaul"
        ref={dialog}
        onClick={(e) => {
          if (e.target === dialog) dialog.close()
        }}
      >
        <button aria-label="Close portrait" onClick={() => dialog.close()}>
          <X />
        </button>
        <img src="./aryan.webp" width="1086" height="1448" alt="Aryan Kaul" />
      </dialog>
    </>
  )
}

export function Community(props) {
  return (
    <section class="club">
      <div class="club-copy">
        <h1>
          Code
          <br />
          Brawlers
        </h1>
        <p>Share a project or find someone to code with on Discord.</p>
        <a class="pill" href="https://discord.gg/7rk8Rhe9wE" target="_blank" rel="noreferrer">
          <Users size={20} />
          Join Code Brawlers
          <ArrowUpRight />
        </a>
      </div>
      <Sculpture kind="links" motion={props.motion} />
    </section>
  )
}
