-- Adds the font, icon-set and animation resource types.
-- Mirrors RESOURCE_TYPES in src/types/catalog.ts.

alter table public.categories drop constraint if exists categories_resource_types_check;
alter table public.categories add constraint categories_resource_types_check
  check (resource_types <@ array['website','landing-page','section','component','animated-component','background','typography','3d','prompt','figma','tool','inspiration','design-system','font','icon-set','animation']::text[]);

alter table public.resources drop constraint if exists resources_resource_type_check;
alter table public.resources add constraint resources_resource_type_check
  check (resource_type in ('website','landing-page','section','component','animated-component','background','typography','3d','prompt','figma','tool','inspiration','design-system','font','icon-set','animation'));
