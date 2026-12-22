<script module lang="ts">
  export const examples: { language: string; code: string; filename?: string; group?: string }[] = [
    {
      language: 'svelte',
      code: `<script>
  import { VideoSection } from '@page-sections/svelte';
<\/script>

<VideoSection
  section={{
    id: 'tour',
    title: 'Tour',
    headline: 'Meet the garden team',
    video: {
      provider: 'html5',
      src: '/media/tour.mp4',
      poster: '/images/tour.jpg',
      captions: [{ src: '/media/tour-en.vtt', language: 'en', label: 'English' }]
    },
    description: 'A short tour of the shared spaces.',
    videoSide: 'left'
  }}
>
  <p><a href="/tour-transcript">Read the transcript</a>.</p>
</VideoSection>`
    },
    {
      language: 'svelte',
      code: `<script>
  import { VideoChaptersSection } from '@page-sections/svelte';
<\/script>

<VideoChaptersSection section={{
  id: 'walk', title: 'Garden walk', headline: 'Explore the garden',
  video: { src: '/media/walk.mp4', poster: '/images/walk.jpg', label: 'Garden tour', width: 1280, height: 720 },
  chapters: [
    { label: 'Entrance', start: 0 },
    { label: 'Greenhouse', start: 6.5 },
    { label: 'Orchard', start: 14 }
  ],
  autoplay: true, loop: true
}} />`
    }
  ];
</script>

<script lang="ts">
  import { HeadingSection, Section, CodeBlock, VideoChaptersSection } from '@page-sections/svelte';
  import Scan from '@lucide/svelte/icons/scan';
  import ZoomIn from '@lucide/svelte/icons/zoom-in';
  import ZoomOut from '@lucide/svelte/icons/zoom-out';
  import { clip } from '#lib/mediaExamples.js';

  const chapterIcons = [Scan, ZoomIn, ZoomOut];

  import { base } from '#lib/paths.js';
  import ContentPage from '#lib/WebsitePage.svelte';
  import SectionAnatomy from '#lib/SectionAnatomy.svelte';
  import SectionPlayground from '#lib/SectionPlayground.svelte';

  import type { PageData } from './$types';
  let { data }: { data: PageData } = $props();
</script>

<ContentPage page={{ title: 'Video', pageTitle: 'Video · Page Sections' }} showContentMenu>
  <HeadingSection
    section={{
      id: 'page-heading',
      title: 'Video',
      headingLevel: 1,
      introduction:
        'Bring motion into a page with native video or a YouTube embed. Add a poster, captions and accompanying text to give the video context.',
      headingSize: 'l',
      background: { color: 'standard', size: 'standard' }
    }}
  />
  <Section
    section={{
      id: 'playground',
      title: 'Try it',
      headline: 'Try it yourself',
      background: { color: 'standard', size: 'standard' }
    }}
  >
    <SectionPlayground kind="video" />
  </Section>
  <SectionAnatomy kind="video" />
  <Section
    section={{
      background: { color: 'standard', size: 'standard' },
      id: 'overview',
      title: 'Overview',
      spacing: 'tight'
    }}
  >
    <div class="prose">
      <p>
        Use VideoSection for a native video player or YouTube embed, optionally paired with text.
      </p>
      <p>
        <a href={base + '/sections/media-text/#playback'}>
          Use a silent loop in Video, HeroSection or MediaTextSection
        </a>. See the <a href={base + '/examples/media/'}>combined example</a>.
      </p>
      <CodeBlock {...examples[0]} highlighted={data.highlights[0]} />
    </div>
  </Section>
  <Section
    section={{
      background: { color: 'standard', size: 'standard' },
      id: 'props-and-configuration',
      title: 'Props and configuration',
      headline: 'Props and configuration',
      variant: 'content'
    }}
  >
    <div class="prose">
      <!-- svelte-ignore a11y_no_noninteractive_tabindex (Overflowing reference tables need keyboard scrolling.) -->
      <div class="table-scroll" tabindex="0" role="region" aria-label="Reference table">
        <table>
          <thead>
            <tr>
              <th>Prop</th>
              <th>Type</th>
              <th>Default</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>section</code></td>
              <td>
                <code>
                  Omit&lt;<a href={base + '/docs/reference/types/#video-section-data'}>
                    VideoSectionData
                  </a>, 'type'&gt;
                </code>
              </td>
              <td>Required</td>
            </tr>
            <tr>
              <td><code>children</code></td>
              <td><code>Snippet</code></td>
              <td>Optional accompanying content after description</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>Alongside <a href={base + '/docs/components/section/'}>SectionDefinition</a>:</p>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex (Overflowing reference tables need keyboard scrolling.) -->
      <div class="table-scroll" tabindex="0" role="region" aria-label="Reference table">
        <table>
          <thead>
            <tr>
              <th>Field</th>
              <th>Type</th>
              <th>Default</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>video</code></td>
              <td>
                <code><a href={base + '/docs/reference/types/#video-data'}>VideoData</a></code>,
                required
              </td>
              <td>No default</td>
            </tr>
            <tr>
              <td><code>description</code></td>
              <td><code>string</code></td>
              <td>Optional plain text</td>
            </tr>
            <tr>
              <td><code>videoSide</code></td>
              <td><code>'left'</code> or <code>'right'</code></td>
              <td>Left unless right is supplied</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>Complete <a href={base + '/docs/reference/types/#video-data'}>VideoData</a>:</p>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex (Overflowing reference tables need keyboard scrolling.) -->
      <div class="table-scroll" tabindex="0" role="region" aria-label="Reference table">
        <table>
          <thead>
            <tr>
              <th>Field</th>
              <th>Type</th>
              <th>Use</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>src</code></td>
              <td><code>string</code>, required</td>
              <td>Media URL, or YouTube ID/URL</td>
            </tr>
            <tr>
              <td><code>provider</code></td>
              <td><code>'html5'</code> or <code>'youtube'</code>, required</td>
              <td>Selects rendering</td>
            </tr>
            <tr>
              <td><code>poster</code></td>
              <td><code>string</code></td>
              <td>Optional native-video poster; ignored by YouTube renderer</td>
            </tr>
            <tr>
              <td><code>captions</code></td>
              <td><code>&#123; src: string; language: string; label: string &#125;[]</code></td>
              <td>Optional native caption tracks; ignored by YouTube renderer</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        The data discriminator is <code>video</code>. Native video has controls, playsinline and
        <code>preload=&quot;metadata&quot;</code>. There are no autoplay, loop, muted, arbitrary
        iframe attributes or custom-control props.
      </p>
    </div>
  </Section>
  <VideoChaptersSection
    section={{
      background: { color: 'standard', size: 'standard' },
      id: 'chapters',
      title: 'Video chapters',
      headline: 'Video chapters',
      description:
        'Jump from the desk view to a close-up of the mouse, then pull back. Watch the progress bars as you play or scrub through the tour.',
      actions: [
        { label: 'Explore media examples', href: base + '/examples/media/', variant: 'primary' }
      ],
      video: clip('desk'),
      chapters: [
        { label: 'Overview', start: 0 },
        { label: 'Close-up', start: 3 },
        { label: 'Pull back', start: 6 }
      ],
      autoplay: true,
      loop: true,
      variant: 'content'
    }}
  >
    {#snippet icon(_, index)}
      {@const Icon = chapterIcons[index]}
      <Icon size={20} aria-hidden="true" />
    {/snippet}
  </VideoChaptersSection>
  <Section
    section={{
      background: { color: 'standard', size: 'standard' },
      id: 'chapter-options',
      title: 'Chapter options',
      spacing: 'tight'
    }}
  >
    <div class="prose">
      <p>
        Use <code>VideoChaptersSection</code> for a tour or tutorial where viewers may want to skip ahead.
        Give each chapter a label and its start time in seconds, beginning at zero. The chapter list follows
        the native player and shows progress as the video plays. Without JavaScript each entry links directly
        to the corresponding time in the file.
      </p>
      <CodeBlock {...examples[1]} highlighted={data.highlights[1]} />
      <p>
        Add <code>description</code> and <code>actions</code> to place a summary next to the player
        on wide screens and above it on smaller screens. The optional
        <code>icon(chapter, index)</code>
        snippet renders beside each label. Use <code>children</code> for extra content below the
        tour. See
        <a href={base + '/docs/reference/types/#video-chapters-section-data'}>
          VideoChaptersSectionData
        </a>
        for all fields.
      </p>
      <p>
        Both <code>autoplay</code> and <code>loop</code> default to false. Autoplay starts muted
        when the video comes into view. Leaving the viewport or hiding the tab suspends playback.
        Visitors who prefer reduced motion can start the video with a chapter or the player
        controls. Use <code>type: 'videoChapters'</code> with the <code>Sections</code> renderer.
      </p>
    </div>
  </Section>
  <Section
    section={{
      background: { color: 'standard', size: 'standard' },
      id: 'youtube',
      title: 'YouTube',
      headline: 'YouTube',
      variant: 'content'
    }}
  >
    <div class="prose">
      <p>
        The source accepts an 11-character ID, a youtu.be URL, or a URL on
        youtube.com/www.youtube.com/youtube-nocookie.com/www.youtube-nocookie.com. The parser takes
        the <code>v</code> query value or final path segment and requires an 11-character ID. Valid
        sources become <code>https://www.youtube-nocookie.com/embed/ID</code>; invalid sources show
        a plain error paragraph.
      </p>
      <p>
        The iframe is lazy-loaded, uses <code>strict-origin-when-cross-origin</code>, allows
        fullscreen and takes its title from headline or title. Provider playback and privacy/consent
        behavior belong to the provider and host application; the library does not supply a consent
        manager.
      </p>
    </div>
  </Section>
  <Section
    section={{
      background: { color: 'standard', size: 'standard' },
      id: 'layout-and-accessibility',
      title: 'Layout and accessibility',
      headline: 'Layout and accessibility',
      variant: 'content'
    }}
  >
    <div class="prose">
      <p>
        The player uses a 16:9 box and <code>--ps-radius</code>. Media/text stack below 600px
        container width and use a 1.7:1 split above it. Right changes visual order, not DOM order.
        Native controls and tracks are in SSR HTML. Provide captions for spoken content and a
        transcript where appropriate; browser/provider playback requirements still apply.
      </p>
      <p>
        Related: <a href={base + '/sections/image/'}>ImageSection</a>,
        <a href={base + '/docs/advanced/ssr/'}>SSR and Progressive Enhancement</a>.
      </p>
    </div>
  </Section>
</ContentPage>
