# Contributing

Thanks for your interest in shahr (formerly hijri-date-kit)!

## Development

```bash
git clone https://github.com/6afe/hijri-date-kit.git
cd hijri-date-kit
npm test   # node --test, no dependencies to install
```

## Guidelines

- Keep the library dependency-free and ESM-only.
- Add a test for every new function or bug fix.
- Calendar behavior follows the arithmetic (civil) Islamic calendar;
  please note any change that affects conversion results in the
  changelog, since dates may shift by a day versus sighting-based
  calendars.
- Open an issue first for larger features so we can discuss the API.
