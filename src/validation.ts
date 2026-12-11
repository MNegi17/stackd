/** Highlight invalid controls without browser validation popovers. */
export function validateTransaction(form:HTMLFormElement){
 const invalid:HTMLElement[]=[];
 const controls=form.querySelectorAll<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>('input:not([type=hidden]),select,textarea');
 for(const control of controls){const empty=control.required&& !control.value.trim();if(!control.validity.valid||empty)invalid.push(control);}
 for(const button of form.querySelectorAll<HTMLElement>('[role=combobox][aria-required=true]')){const value=button.parentElement?.querySelector<HTMLInputElement>('input[type=hidden]')?.value;if(!value)invalid.push(button);}
 const account=form.querySelector<HTMLInputElement>('input[name=account_id]'),destination=form.querySelector<HTMLInputElement>('input[name=destination_id]');
 if(destination?.value&&destination.value===account?.value){const button=destination.parentElement?.querySelector<HTMLElement>('[role=combobox]');if(button)invalid.push(button);}
 for(const control of invalid){control.setAttribute('aria-invalid','true');control.classList.remove('sk-field-shake');void control.offsetWidth;control.classList.add('sk-field-shake');}
 if(invalid.length){invalid[0].focus();invalid[0].scrollIntoView?.({block:'center',behavior:'smooth'});return false;}
 return true;
}
