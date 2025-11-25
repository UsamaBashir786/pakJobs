/**
 * formBuilder.js
 * Build forms from a lightweight JSON schema, client validation, and submit handling.
 *
 * Schema example:
 * {
 *   id: "jobForm",
 *   fields: [
 *     { name: "title", label:"Job Title", type:"text", required:true, placeholder:"e.g. PHP Developer" },
 *     { name: "company", label:"Company", type:"text" },
 *     { name: "apply_link", label:"Apply URL", type:"url", required:true }
 *   ],
 *   onSubmit: async (data, formEl) => { ... }
 * }
 *
 * Returns { form, getValues, setValues, validate }
 */

const FormBuilder = (() => {
  function createField(f) {
    const wrapper = document.createElement('div');
    wrapper.className = 'form-row';
    const label = document.createElement('label');
    label.textContent = f.label || f.name;
    label.htmlFor = `${f.name}`;
    wrapper.appendChild(label);

    let input;
    if (f.type === 'textarea') {
      input = document.createElement('textarea');
      input.rows = f.rows || 4;
    } else if (f.type === 'select') {
      input = document.createElement('select');
      (f.options || []).forEach(opt => {
        const o = document.createElement('option');
        o.value = opt.value;
        o.textContent = opt.label || opt.value;
        input.appendChild(o);
      });
    } else {
      input = document.createElement('input');
      input.type = f.type || 'text';
    }

    input.id = f.name;
    input.name = f.name;
    input.placeholder = f.placeholder || '';
    input.className = 'form-input';
    if (f.required) input.setAttribute('required', 'required');

    // help / note
    if (f.help) {
      const help = document.createElement('div');
      help.className = 'form-help';
      help.textContent = f.help;
      wrapper.appendChild(help);
    }

    // error placeholder
    const err = document.createElement('div');
    err.className = 'form-error';
    err.style.display = 'none';
    wrapper.appendChild(input);
    wrapper.appendChild(err);

    return { wrapper, input, err };
  }

  function validateField(input, rules = {}) {
    const val = input.value?.trim?.();
    if (rules.required && (!val || val.length === 0)) return 'This field is required';
    if (rules.type === 'email' && val && !/\S+@\S+\.\S+/.test(val)) return 'Invalid email';
    if (rules.type === 'url' && val) {
      try { new URL(val); } catch(e) { return 'Invalid URL'; }
    }
    if (rules.minLength && val && val.length < rules.minLength) return `Min ${rules.minLength} chars`;
    if (rules.custom && typeof rules.custom === 'function') {
      const customMsg = rules.custom(val);
      if (customMsg) return customMsg;
    }
    return null;
  }

  function build(schema) {
    const form = document.createElement('form');
    form.className = 'fb-form';
    form.id = schema.id || `form-${Date.now()}`;

    const fieldMap = {};
    (schema.fields || []).forEach(f => {
      const { wrapper, input, err } = createField(f);
      fieldMap[f.name] = { input, err, schema: f };
      form.appendChild(wrapper);
    });

    // buttons
    const actions = document.createElement('div');
    actions.className = 'form-actions';
    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'btn btn-primary';
    submitBtn.textContent = schema.submitText || 'Submit';
    actions.appendChild(submitBtn);
    form.appendChild(actions);

    // helper APIs
    function getValues() {
      const out = {};
      Object.keys(fieldMap).forEach(k => out[k] = fieldMap[k].input.value);
      return out;
    }

    function setValues(obj = {}) {
      Object.keys(obj).forEach(k => {
        if (fieldMap[k]) fieldMap[k].input.value = obj[k];
      });
    }

    function clearErrors() {
      Object.keys(fieldMap).forEach(k => {
        const e = fieldMap[k].err;
        e.style.display = 'none';
        e.textContent = '';
        fieldMap[k].input.classList.remove('input-error');
      });
    }

    function validate() {
      clearErrors();
      let ok = true;
      Object.keys(fieldMap).forEach(k => {
        const f = fieldMap[k];
        const rule = f.schema;
        const msg = validateField(f.input, rule);
        if (msg) {
          f.err.style.display = 'block';
          f.err.textContent = msg;
          f.input.classList.add('input-error');
          ok = false;
        }
      });
      return ok;
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validate()) return;
      const data = getValues();
      if (schema.onSubmit && typeof schema.onSubmit === 'function') {
        // allow onSubmit to return promise
        await schema.onSubmit(data, form);
      }
    });

    return { form, getValues, setValues, validate, submitBtn };
  }

  return { build };
})();

// expose
if (typeof window !== 'undefined') window.FormBuilder = FormBuilder;
export default FormBuilder;
