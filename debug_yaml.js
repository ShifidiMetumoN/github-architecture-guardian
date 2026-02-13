const yaml = require('js-yaml');
try {
    const doc = yaml.load('hello: world');
    console.log(doc);
} catch (e) {
    console.log(e);
}
