import { createSignal, For, Switch, Match, onCleanup } from 'solid-js'
import ArrowLeft from 'lucide-solid/icons/arrow-left'
import ArrowRight from 'lucide-solid/icons/arrow-right'
import ArrowUpRight from 'lucide-solid/icons/arrow-up-right'
import Copy from 'lucide-solid/icons/copy'
import Check from 'lucide-solid/icons/check'
import Github from 'lucide-solid/icons/github'
import Linkedin from 'lucide-solid/icons/linkedin'
import Award from 'lucide-solid/icons/award'
import BookOpen from 'lucide-solid/icons/book-open'
import { animate } from 'animejs'
import { email, github, linkedin, projects, skills, credentials } from './content'
import { Portrait, Community } from './Artwork'
import ToolIcon from './ToolIcon'
import Sculpture from './Sculpture'

function Out(props) {
  return (
    <a class={props.class} href={props.href} rel="noreferrer" target="_blank">
      {props.children}
      <ArrowUpRight size={20} />
    </a>
  )
}
function Tags(props) {
  return (
    <ul class="tags">
      <For each={props.items}>
        {(name) => (
          <li>
            <ToolIcon name={name} />
            {name}
          </li>
        )}
      </For>
    </ul>
  )
}
function Work(props) {
  const item = () => projects[props.index]
  return (
    <div class="split work">
      <div class="column">
        <h1>Projects</h1>
        <div class="list">
          <For each={projects}>
            {(p, i) => (
              <a
                class="row"
                href={'#projects/' + p.slug}
                aria-current={props.index === i() ? 'true' : undefined}
              >
                {p.name}
                <ArrowRight />
              </a>
            )}
          </For>
        </div>
        <Out class="muted-link" href={github + '?tab=repositories'}>
          All repositories
        </Out>
      </div>
      <article class="details" aria-live="polite">
        <div class="project-picture">
          <div class={'artwork ' + item().slug} />
        </div>
        <div class="story">
          <Tags items={item().stack} />
          <h2>{item().name}</h2>
          <p>{item().summary}</p>
          <details>
            <summary>How to contribute</summary>
            <p>{item().test}</p>
          </details>
          <div class="buttons">
            <Out class="pill" href={github + '/' + item().repo}>
              <Github size={18} />
              Source code
            </Out>
            <Out class="inline-link" href={item().link}>
              {item().action}
            </Out>
          </div>
        </div>
      </article>
    </div>
  )
}
function About(props) {
  const [section, setSection] = createSignal('Experience')
  let info
  return (
    <div class="split about">
      <div class="column">
        <div class="bio-title">
          <Portrait />
          <h1>About me</h1>
        </div>
        <p>
          I’m Aryan Kaul, a software engineer and Founder Of Code Brawlers Community. I study computer
          science at Amity University in Greater Noida.
        </p>
        <p>
          I build native developer tools and web apps. I’m curious about what it takes to move a machine
          learning model from a notebook into production.
        </p>
        <p>Outside engineering, I’m learning Japanese.</p>
        <a class="inline-link" href="#contact">
          Get in touch <ArrowUpRight />
        </a>
      </div>
      <div class="bio">
        <div class="switches">
          <For each={['Experience', 'Education', 'Credentials', 'Research']}>
            {(s) => (
              <button
                aria-pressed={section() === s}
                onClick={() => {
                  info.scrollTop = 0
                  setSection(s)
                  if (props.motion)
                    animate(info, { opacity: [0.3, 1], x: [10, 0], duration: 340, ease: 'outExpo' })
                }}
              >
                {s}
              </button>
            )}
          </For>
        </div>
        <div class="entries" classList={{ papers: section() === 'Research' }} ref={info} aria-live="polite">
          <Switch>
            <Match when={section() === 'Experience'}>
              <section>
                <h2>Founder Of Code Brawlers Community</h2>
                <p>I bring developers together to share projects and find collaborators.</p>
              </section>
              <section>
                <h2>Variyas Labs</h2>
                <p>Software engineering intern. Worked with React, Next.js, Go, REST APIs, AWS and Restic.</p>
              </section>
              <section>
                <h2>CodSoft</h2>
                <p>Python programming intern</p>
              </section>
              <section>
                <h2>Community</h2>
                <p>Google Gemini Student Ambassador and NVIDIA 6G Developer Program member.</p>
              </section>
            </Match>
            <Match when={section() === 'Education'}>
              <section>
                <h2>Amity University</h2>
                <p>Bachelor of Technology in Computer Science. Expected October 2028.</p>
              </section>
              <section>
                <h2>IIT Guwahati</h2>
                <p>
                  Credit Link Program in Artificial Intelligence and Machine Learning. Completed February
                  2026.
                </p>
              </section>
              <section>
                <h2>Amity University</h2>
                <p>Diploma in Computer Science and Engineering. Completed in 2025.</p>
              </section>
            </Match>
            <Match when={section() === 'Credentials'}>
              <For each={credentials}>
                {([code, name, href]) => (
                  <section>
                    <p>Microsoft Certified</p>
                    <h2>{name}</h2>
                    <Out class="inline-link" href={href}>
                      Verify {code}
                    </Out>
                  </section>
                )}
              </For>
              <Out class="inline-link" href={github + '#microsoft-certifications'}>
                More credentials
              </Out>
            </Match>
            <Match when={section() === 'Research'}>
              <section>
                <p class="publication">IEEE CE2CT, July 2026</p>
                <h2>Malware Detection Using Machine Learning: A Comparitive Study</h2>
                <p>
                  We compared how machine learning classifiers detect malware using the same preprocessing
                  steps and standardized datasets.
                </p>
                <Out class="doi" href="https://doi.org/10.1109/CE2CT68422.2026.11756118">
                  <BookOpen size={18} /> <span>doi.org/10.1109/CE2CT68422.2026.11756118</span>
                </Out>
              </section>
              <section>
                <p class="publication">Publication in progress</p>
                <h2>
                  Energy Optimization and Carbon Mitigation Strategies for AI Workloads in Cloud Data Centers:
                  A Systematic Literature Review
                </h2>
                <p>
                  I reviewed how model compression, scheduling, cooling and shifting workloads to cleaner
                  power sources affect energy use and emissions.
                </p>
                <a
                  class="inline-link"
                  href={'mailto:' + email + '?subject=Request%20for%20your%20AI%20energy%20review'}
                >
                  Request a copy <ArrowUpRight size={19} />
                </a>
              </section>
              <section class="recognition">
                <Award aria-hidden="true" size={24} />
                Best Research Paper Award
              </section>
            </Match>
          </Switch>
        </div>
      </div>
    </div>
  )
}
function Stack(props) {
  const [group, setGroup] = createSignal('Languages')
  let tools
  return (
    <div class="split stack">
      <div class="column">
        <h1>Tech stack</h1>
        <div class="list">
          <For each={Object.keys(skills)}>
            {(name) => (
              <button
                class="row"
                aria-pressed={group() === name}
                onClick={() => {
                  setGroup(name)
                  tools.scrollTop = 0
                  if (props.motion)
                    animate(tools, { opacity: [0.3, 1], y: [10, 0], duration: 350, ease: 'outExpo' })
                }}
              >
                <ToolIcon name={name} />
                {name}
                <ArrowRight />
              </button>
            )}
          </For>
        </div>
      </div>
      <div class="lab">
        <Sculpture motion={props.motion} />
        <div ref={tools} aria-live="polite">
          <h2>{group()}</h2>
          <Tags items={skills[group()]} />
        </div>
      </div>
    </div>
  )
}
function Contact(props) {
  const [message, setMessage] = createSignal('')
  let timer
  onCleanup(() => clearTimeout(timer))
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setMessage('Email copied')
    } catch {
      setMessage('Select the address above to copy it.')
    }
    clearTimeout(timer)
    timer = setTimeout(() => setMessage(''), 3000)
  }
  return (
    <section class="contact">
      <div class="contact-copy">
        <h1>
          <span>Get in</span> <span>touch</span>
        </h1>
        <p>Want to contribute to a project or build something together?</p>
        <div class="address">
          <a href={'mailto:' + email}>{email}</a>
          <button onClick={copy} aria-label="Copy email address">
            {message() === 'Email copied' ? <Check /> : <Copy />}
          </button>
          <output>{message()}</output>
        </div>
        <div class="buttons">
          <Out class="inline-link" href={github}>
            <Github /> GitHub
          </Out>
          <Out class="inline-link" href={linkedin}>
            <Linkedin /> LinkedIn
          </Out>
        </div>
      </div>
      <Sculpture kind="at" motion={props.motion} />
    </section>
  )
}
export default function Pages(props) {
  return (
    <div class="page" classList={{ 'accent-page': props.page === 'contact' || props.page === 'community' }}>
      <a class="back" href="#home">
        <ArrowLeft size={18} /> Home
      </a>
      <Switch>
        <Match when={props.page === 'projects'}>
          <Work index={props.index} />
        </Match>
        <Match when={props.page === 'about'}>
          <About motion={props.motion} />
        </Match>
        <Match when={props.page === 'stack'}>
          <Stack motion={props.motion} />
        </Match>
        <Match when={props.page === 'contact'}>
          <Contact motion={props.motion} />
        </Match>
        <Match when={props.page === 'community'}>
          <Community motion={props.motion} />
        </Match>
      </Switch>
    </div>
  )
}
