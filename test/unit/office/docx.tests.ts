import { Docx } from 'src/office/docx';
import { XmlParser } from 'src/xml';
import { Zip } from 'src/zip';
import { readFixture } from '../../fixtures/fixtureUtils';

describe(nameof(Docx), () => {

    it('parses each part once, however many headers and footers are looked up', async () => {
        const parser = new XmlParser();
        const parse = jest.spyOn(parser, 'parse');
        const zip = await Zip.load(readFixture('header and footer.docx'));
        const docx = await Docx.open(zip, parser);
        const mainXml = await zip.getFile(docx.mainDocument.path).getContentText();

        const parts = await docx.getContentParts();
        const roots = await Promise.all(parts.map(part => part.xmlRoot()));

        expect(parts.length).toBeGreaterThan(1);
        expect(parse.mock.calls.filter(([xml]) => xml === mainXml)).toHaveLength(1);
        expect(await docx.mainDocument.xmlRoot()).toBe(roots[0]);
    });
});
