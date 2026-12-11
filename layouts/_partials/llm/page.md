{{- /* One page as clean Markdown for AI tools. Used by the per-page index.md files and by /llms-full.txt.
       Shortcodes are swapped for the same data the HTML uses, raw HTML is turned into Markdown,
       and site links are made absolute so they still work when the text is read on its own. */ -}}
{{- $p := . -}}
{{- $home := site.Home.Permalink -}}
{{- $sp := hugo.Data.speaking -}}
{{- $c := $p.RawContent -}}

{{- /* {{< talks >}} */ -}}
{{- $s := "" -}}
{{- range $sp.topics }}{{ $s = printf "%s- **%s.** %s Great for: %s.\n" $s .title .blurb .for }}{{ end -}}
{{- $c = replace $c "{{< talks >}}" $s -}}

{{- /* {{< venues >}} */ -}}
{{- $s = "" -}}
{{- range $sp.venues }}{{ $s = printf "%s- **%s**: %s\n" $s .name .role }}{{ end -}}
{{- $s = printf "%s\nFormats: %s.\n" $s (delimit $sp.formats ", ") -}}
{{- $c = replace $c "{{< venues >}}" $s -}}

{{- /* {{< invite-form >}} */ -}}
{{- $s = printf "To invite Shivam to speak, email [%s](mailto:%s) with the event name, date, place, audience and a topic (or ask him to suggest one). The form at %sspeaking/#invite writes this email for you.\n" $sp.email $sp.email $home -}}
{{- $c = replace $c "{{< invite-form >}}" $s -}}

{{- /* {{< speaker-kit >}} */ -}}
{{- $s = printf "Short bio, ready to paste:\n\n> %s\n\nHeadshot: %s\n" $sp.bio (resources.Get "images/profile.png").Permalink -}}
{{- $c = replace $c "{{< speaker-kit >}}" $s -}}

{{- /* {{< projects set="shipped" >}} and {{< projects set="lab" >}} */ -}}
{{- $s = "" -}}
{{- range hugo.Data.projects.shipped }}{{ $s = printf "%s- **%s** (%s): %s. %s %s. %s\n" $s .name .where .kind .stat .stat_label .blurb }}{{ end -}}
{{- $c = replace $c `{{< projects set="shipped" >}}` $s -}}
{{- $s = "" -}}
{{- range hugo.Data.projects.lab -}}
  {{- if .url }}{{ $s = printf "%s- [%s](%s) (%s): %s\n" $s .name .url .tag .blurb }}
  {{- else }}{{ $s = printf "%s- **%s** (%s, private): %s\n" $s .name .tag .blurb }}{{ end -}}
{{- end -}}
{{- $c = replace $c `{{< projects set="lab" >}}` $s -}}

{{- /* {{< speedrun >}} */ -}}
{{- $s = "" -}}
{{- range hugo.Data.career }}{{ $s = printf "%s- **%s**: %s. %s\n" $s .year .title .note }}{{ end -}}
{{- $c = replace $c "{{< speedrun >}}" $s -}}

{{- /* HTML to Markdown, then absolute links */ -}}
{{- $c = replaceRE `<a [^>]*href="([^"]+)"[^>]*>([^<]+)</a>` "[${2}](${1})" $c -}}
{{- $c = replaceRE `<[^>]+>` "" $c -}}
{{- $c = replaceRE `[ \t]*\{#[\w-]+\}` "" $c -}}
{{- $c = replaceRE `\]\(/` (printf "](%s" $home) $c -}}
{{- $c = replaceRE `\]\(#` (printf "](%s#" $p.Permalink) $c -}}
{{- $c = replaceRE `\n{3,}` "\n\n" $c -}}

# {{ $p.Title }}
{{ with $p.Description | default $p.Summary }}
> {{ . | plainify }}
{{ end }}
Source: {{ $p.Permalink }}
Author: {{ site.Params.author }}{{ if eq $p.Section "posts" }}{{ if $p.IsPage }} · Published {{ $p.Date.Format "2 January 2006" }}{{ end }}{{ end }} · Last updated {{ $p.Lastmod.Format "2 January 2006" }}

{{ with trim $c "\n" }}{{ . }}
{{ end }}
{{- if and $p.IsSection (eq $p.Section "posts") }}
{{ range $p.RegularPages }}- [{{ .Title }}]({{ with .OutputFormats.Get "markdown" }}{{ .Permalink }}{{ end }}) ({{ .Date.Format "2 January 2006" }}): {{ .Summary | plainify }}
{{ end }}
{{- end }}
