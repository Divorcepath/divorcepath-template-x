import { XmlParser } from 'src/xml';

describe(nameof(XmlParser), () => {

    const parser = new XmlParser();

    describe(nameof(parser.parse), () => {

        it('accepts a snippet that does not declare its Word prefixes', () => {
            const node = parser.parse('<w:hyperlink r:id="rId1"><w:r/></w:hyperlink>');
            expect(node.nodeName).toEqual('w:hyperlink');
            expect(node.childNodes[0].nodeName).toEqual('w:r');
        });

        it('does not add namespace attributes to a snippet', () => {
            const node = parser.parse('<w:r r:id="rId1"/>');
            expect(parser.serialize(node)).toMatch(/<w:r r:id="rId1"\/>$/);
        });

        it('accepts white space before the xml declaration', () => {
            const node = parser.parse('\n  <?xml version="1.0"?><root/>');
            expect(node.nodeName).toEqual('root');
        });
    });

    describe(nameof(parser.domParse), () => {

        it('returns the namespace that a part declares', () => {
            const doc = parser.domParse('<w:document xmlns:w="urn:test"/>');
            expect(doc.documentElement.namespaceURI).toEqual('urn:test');
        });
    });
});
