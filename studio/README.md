# Sanity Clean Content Studio

Congratulations, you have now installed the Sanity Content Studio, an open source real-time content editing environment connected to the Sanity backend.

Now you can do the following things:

- [Read “getting started” in the docs](https://www.sanity.io/docs/introduction/getting-started?utm_source=readme)
- [Join the community Slack](https://slack.sanity.io/?utm_source=readme)
- [Extend and build plugins](https://www.sanity.io/docs/content-studio/extending?utm_source=readme)

## Sanity upgrades

Use public Sanity APIs for custom inputs and previews. After upgrading Sanity,
verify that breadcrumb fields remain editable and that document previews render
in the delete dialog.

## Presentation preview environment

The Studio server exposes the non-sensitive `RADIX_ENVIRONMENT` value at
`/api/studio-environment`. Presentation uses it to select the production or
preproduction web preview, falling back to the Studio hostname when unavailable.
The shared preview URL resolver is asynchronous; callers must await its result.
