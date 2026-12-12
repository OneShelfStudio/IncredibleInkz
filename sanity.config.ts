import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schema } from './src/sanity/schema';
import { apiVersion, dataset, projectId } from './src/sanity/env';

export default defineConfig({
  basePath: '/studio',
  projectId: projectId === 'pending-setup' ? 'placeholder' : projectId,
  dataset,
  title: 'IncredibleInkz Studio CMS',
  schema,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('IncredibleInkz CMS')
          .items([
            S.listItem()
              .title('Client Appointments')
              .child(S.documentTypeList('booking').title('Appointments')),
            S.listItem()
              .title('Instagram & Portfolio Gallery')
              .child(S.documentTypeList('galleryPost').title('Gallery Posts')),
            S.listItem()
              .title('Flash Drops & Specials')
              .child(S.documentTypeList('flashDrop').title('Flash Drops')),
            S.listItem()
              .title('Studio Settings')
              .child(S.documentTypeList('studioSettings').title('Studio Settings')),
          ]),
    }),
  ],
});
