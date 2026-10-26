import { Field, FieldSelect } from '../../components/ui/field';
import { Panel } from '../../components/ui/panel';

export function FieldDemo() {
  return (
    <Panel className="grid max-w-xl gap-5 p-5 sm:grid-cols-2">
      <label className="grid content-start gap-2">
        <span className="eyebrow">Email address</span>
        <Field type="email" placeholder="you@example.com" />
      </label>
      <label className="grid content-start gap-2">
        <span className="eyebrow">Learning level</span>
        <FieldSelect defaultValue="beginner">
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </FieldSelect>
      </label>
      <label className="grid content-start gap-2 sm:col-span-2">
        <span className="eyebrow">Disabled</span>
        <Field value="Read-only example" disabled readOnly />
      </label>
    </Panel>
  );
}
