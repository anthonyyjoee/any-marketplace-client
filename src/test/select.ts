import { screen } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';

/** Opens the select named `select` and picks the option named `option`, as a user would (`userEvent` or a `setup()` instance). */
export async function chooseOption(
  user: Pick<UserEvent, 'click'>,
  select: string | RegExp,
  option: string | RegExp,
): Promise<void> {
  await user.click(screen.getByRole('combobox', { name: select }));
  await user.click(await screen.findByRole('option', { name: option }));
}
